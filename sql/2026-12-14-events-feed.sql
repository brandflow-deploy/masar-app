-- Events feed: monthly auto-refresh of Egypt holidays inside Postgres, plus our curated list.
-- Additive only: create extension / create table if not exists / create or replace function.

create extension if not exists http with schema extensions;

create table if not exists public.events_feed (
  id      int primary key default 1,
  updated date,
  items   jsonb not null default '[]'::jsonb,
  sources jsonb not null default '[]'::jsonb,
  ran_at  timestamptz
);
alter table public.events_feed enable row level security;
drop policy if exists events_feed_read on public.events_feed;
create policy events_feed_read on public.events_feed for select using (true);

create table if not exists public.events_custom (
  id   serial primary key,
  d    date not null,
  ar   text not null,
  type text not null check (type in ('world','promo')),
  est  boolean not null default false
);
alter table public.events_custom enable row level security;
drop policy if exists events_custom_read on public.events_custom;
create policy events_custom_read on public.events_custom for select using (true);
drop policy if exists events_custom_write on public.events_custom;
create policy events_custom_write on public.events_custom for all
  using (exists (select 1 from public.app_admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.app_admins a where a.user_id = auth.uid()));

insert into public.events_custom(d, ar, type, est)
select v.d::date, v.ar::text, v.type::text, v.est::boolean from (values
('2026-01-01','رأس السنة','promo',false),
('2026-01-24','اليوم العالمي للتعليم','world',false),
('2026-02-11','اليوم العالمي للمرأة والفتاة في العلوم','world',false),
('2026-02-13','اليوم العالمي للإذاعة','world',false),
('2026-02-18','بداية رمضان','promo',true),
('2026-02-21','اليوم العالمي للغة الأم','world',false),
('2026-03-03','اليوم العالمي للحياة البرية','world',false),
('2026-03-20','اليوم العالمي للسعادة','world',false),
('2026-03-21','اليوم العالمي لمتلازمة داون','world',false),
('2026-03-22','اليوم العالمي للمياه','world',false),
('2026-04-12','اليوم العالمي للرحلات الفضائية','world',false),
('2026-04-22','يوم الأرض','world',false),
('2026-05-03','اليوم العالمي لحرية الصحافة','world',false),
('2026-06-05','اليوم العالمي للبيئة','world',false),
('2026-06-08','اليوم العالمي للمحيطات','world',false),
('2026-06-20','اليوم العالمي للاجئين','world',false),
('2026-07-15','أوكازيون نص السنة','promo',false),
('2026-08-12','اليوم العالمي للشباب','world',false),
('2026-09-01','العودة للمدارس','promo',false),
('2026-09-21','اليوم العالمي للسلام','world',false),
('2026-10-01','اليوم العالمي لكبار السن','world',false),
('2026-10-04','موسم الأوكازيون الشتوي','promo',false),
('2026-10-11','اليوم العالمي للفتاة','world',false),
('2026-10-24','يوم الأمم المتحدة','world',false),
('2026-11-27','الجمعة البيضاء','promo',false),
('2026-12-01','اليوم العالمي للإيدز','world',false),
('2026-12-03','اليوم العالمي للأشخاص ذوي الإعاقة','world',false),
('2026-12-10','اليوم العالمي لحقوق الإنسان','world',false),
('2026-12-25','الكريسماس','promo',false)
) v(d,ar,type,est)
where not exists (select 1 from public.events_custom c where c.d = v.d::date and c.ar = v.ar);

create or replace function public.refresh_events_feed()
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  y int := extract(year from now())::int;
  raw jsonb; raw2 jsonb; eg jsonb := '[]'::jsonb; allitems jsonb;
  h jsonb; nm text; ar text; dd date;
begin
  begin
    raw  := (extensions.http_get('https://date.nager.at/api/v3/PublicHolidays/'||y||'/EG')).content::jsonb;
    raw2 := (extensions.http_get('https://date.nager.at/api/v3/PublicHolidays/'||(y+1)||'/EG')).content::jsonb;
  exception when others then
    return jsonb_build_object('ok', false, 'why', 'fetch failed');
  end;
  for h in select * from jsonb_array_elements(raw) loop
    nm := coalesce(h->>'name','');
    dd := (h->>'date')::date;
    ar := case
      when nm like 'Prophet%Tentative%' then 'المولد النبوي'
      when nm = 'Sham El-Nessim' then 'شم النسيم'
      when nm = 'Eid Al-Adha' then 'عيد الأضحى'
      when nm = 'Eid Al-Fitr' then 'عيد الفطر'
      when nm = 'Islamic New Year' then 'رأس السنة الهجرية'
      when nm = 'Prophet Muhammad''s Birthday' then 'المولد النبوي'
      when nm = 'Christmas Day (Orthodox)' then 'عيد الميلاد المجيد'
      when nm = 'Labour Day' then 'عيد العمال'
      when nm = 'Armed Forces Day' then 'عيد القوات المسلحة'
      when nm = 'Sinai Liberation Day' then 'عيد تحرير سيناء'
      when nm = 'June 30 Revolution' then 'ثورة 30 يونيو'
      when nm = 'Revolution Day' then 'عيد ثورة 23 يوليو'
      when nm = 'Revolution Day 2011 / National Police Day' then 'عيد الثورة 25 يناير'
      when nm = 'Coptic Easter' then 'عيد القيامة'
      else coalesce(nullif(h->>'localName',''), nm) end;
    if not exists (select 1 from jsonb_array_elements(eg) e
                   where (e->>'d')::date = dd and (e->>'ar') = ar) then
      eg := eg || jsonb_build_object('d', dd, 'ar', ar, 'en', nm, 'type','eg',
             'est', nm ilike '%tentative%');
    end if;
  end loop;
  for h in select * from jsonb_array_elements(raw2) loop
    nm := coalesce(h->>'name','');
    dd := (h->>'date')::date;
    ar := case
      when nm like 'Prophet%Tentative%' then 'المولد النبوي'
      when nm = 'Sham El-Nessim' then 'شم النسيم'
      when nm = 'Eid Al-Adha' then 'عيد الأضحى'
      when nm = 'Eid Al-Fitr' then 'عيد الفطر'
      when nm = 'Islamic New Year' then 'رأس السنة الهجرية'
      when nm = 'Prophet Muhammad''s Birthday' then 'المولد النبوي'
      when nm = 'Christmas Day (Orthodox)' then 'عيد الميلاد المجيد'
      when nm = 'Labour Day' then 'عيد العمال'
      when nm = 'Armed Forces Day' then 'عيد القوات المسلحة'
      when nm = 'Sinai Liberation Day' then 'عيد تحرير سيناء'
      when nm = 'June 30 Revolution' then 'ثورة 30 يونيو'
      when nm = 'Revolution Day' then 'عيد ثورة 23 يوليو'
      when nm = 'Revolution Day 2011 / National Police Day' then 'عيد الثورة 25 يناير'
      when nm = 'Coptic Easter' then 'عيد القيامة'
      else coalesce(nullif(h->>'localName',''), nm) end;
    if not exists (select 1 from jsonb_array_elements(eg) e
                   where (e->>'d')::date = dd and (e->>'ar') = ar) then
      eg := eg || jsonb_build_object('d', dd, 'ar', ar, 'en', nm, 'type','eg',
             'est', nm ilike '%tentative%');
    end if;
  end loop;
  -- one row per multi-day holiday run
  select coalesce(jsonb_agg(x order by (x->>'d')), '[]'::jsonb) into eg
  from (select e as x from jsonb_array_elements(eg) e
        where (e->>'d')::date = (select min((f->>'d')::date) from jsonb_array_elements(eg) f
                                  where f->>'ar' = e->>'ar' and left(f->>'d',4) = left(e->>'d',4))) q;
  select eg || coalesce(jsonb_agg(jsonb_build_object('d', c.d, 'ar', c.ar, 'type', c.type, 'est', c.est)), '[]'::jsonb)
    into allitems from public.events_custom c;
  insert into public.events_feed(id, updated, items, sources, ran_at)
  values (1, current_date, allitems,
          jsonb_build_array('Nager.Date (Egypt)','Masar curated'), now())
  on conflict (id) do update set updated = excluded.updated, items = excluded.items,
    sources = excluded.sources, ran_at = excluded.ran_at;
  return jsonb_build_object('ok', true, 'count', jsonb_array_length(allitems), 'updated', current_date);
end $$;

revoke all on function public.refresh_events_feed() from public, anon, authenticated;

select cron.unschedule('masar-refresh-events') where exists (select 1 from cron.job where jobname='masar-refresh-events');
select cron.schedule('masar-refresh-events','15 4 1 * *','select public.refresh_events_feed()');
