-- Business events in Egypt (marketing / startups / dev+AI / materials) for the فعاليات tab.
-- Additive only: create table if not exists, policies, upsert by id, one cron job.

create table if not exists public.biz_events (
  id          text primary key,
  field       text not null check (field in ('marketing','startup','dev','materials')),
  title_ar    text not null,
  title_en    text,
  starts_on   date not null,
  ends_on     date,
  city        text,
  venue       text,
  fee         text not null default 'unknown' check (fee in ('free','paid','unknown')),
  fee_note    text,
  url         text,
  source_name text,
  source_url  text,
  note        text,
  active      boolean not null default true,
  updated_at  timestamptz not null default now()
);
create index if not exists biz_events_start_idx on public.biz_events (starts_on);

alter table public.biz_events enable row level security;
drop policy if exists biz_events_read on public.biz_events;
create policy biz_events_read on public.biz_events for select using (true);
drop policy if exists biz_events_write on public.biz_events;
create policy biz_events_write on public.biz_events for all
  using (exists (select 1 from public.app_admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.app_admins a where a.user_id = auth.uid()));
grant select on public.biz_events to anon, authenticated;

insert into public.biz_events (id, field, title_ar, title_en, starts_on, ends_on, city, venue, fee, fee_note, url, source_name, source_url, note) values
('pgday-eg-2027','dev','PgDay Egypt 2027 — مؤتمر PostgreSQL مصر','PgDay Egypt 2027','2027-01-30',null,'العاصمة الإدارية الجديدة','معهد تكنولوجيا المعلومات (ITI)','free','الموقع الرسمي: Free to attend','https://2027.pgegypt.org/','PgDay Egypt — الصفحة الرسمية','https://2027.pgegypt.org/','يوم واحد ومسار واحد، جلسات عملية من ناس بتشغل Postgres في الإنتاج.'),
('founders-live-cairo-2027-01','startup','Founders Live Cairo — عروض مؤسسين','Founders Live Cairo','2027-01-30',null,'الجيزة','Creativa Innovation Hub — الدقي','free','التسجيل مطلوب على صفحة الفعالية','https://luma.com/founderslive-cairo-2027-01','Luma — صفحة الفعالية الرسمية','https://luma.com/founderslive-cairo-2027-01','٥ مؤسسين، عرض ٩٩ ثانية لكل واحد وأسئلة من الجمهور. من ١٠ص لـ ٢م.'),
('cairo-fashion-tex-83','materials','معرض القاهرة الدولي للأزياء والمنسوجات (الدورة 83)','Cairo Fashion & Tex (83rd)','2027-03-24','2027-03-27','القاهرة','مركز القاهرة الدولي للمؤتمرات (CICC)','unknown','معرض تجاري — مفيش سعر دخول معلن على الموقع','https://www.cairofashiontex.com/','الموقع الرسمي للمعرض','https://www.cairofashiontex.com/','تقويم المنظم (Pyramids Group) مكتوب فيه 25–27 مارس، والموقع الرسمي بيقول 24–27.'),
('route-tech-summit-2027','dev','Route Tech Summit 2027','Route Tech Summit 2027','2027-04-10',null,'القاهرة','استاد القاهرة','unknown','مفيش سعر تذاكر معلن على الموقع','https://routetechsummit.com/','الموقع الرسمي','https://routetechsummit.com/','يوم واحد بيجمع سوق التكنولوجيا في مصر — ١٥ ألف حاضر مستهدف.'),
('mea-ai-summit-2027','dev','MEA AI Summit 2027 — الذكاء الاصطناعي التطبيقي','MEA AI Summit 2027','2027-04-19','2027-04-20','العاصمة الإدارية الجديدة','The St. Regis — العاصمة الإدارية','unknown','المشاركة بتقديم ومراجعة من الفريق (٥ أيام عمل)، مفيش سعر معلن','https://meaaisummit.com/','الموقع الرسمي','https://meaaisummit.com/','متقام في نفس المكان ونفس الأيام مع caisec 27.'),
('ccs-2027','marketing','قمة صناع المحتوى 2027 (CCS)','Content Creators Summit 2027','2027-05-08',null,'العاصمة الإدارية الجديدة','The St. Regis — العاصمة الإدارية','unknown','مفيش سعر تذاكر معلن على الموقع','https://creatorshubeg.com/events/ccs-2027','الموقع الرسمي','https://creatorshubeg.com/events/ccs-2027','يوم واحد لصناع المحتوى والمؤثرين والبراندات واقتصاد المبدعين.'),
('techne-summit-2027','startup','Techne Summit 2027 — القاهرة والإسكندرية','Techne Summit 2027','2027-09-25','2027-09-26','القاهرة',null,'unknown','مفيش سعر معلن على الموقع','https://technesummit.com/2027','الموقع الرسمي','https://technesummit.com/2027','في نسخة تانية في الإسكندرية (مكتبة الإسكندرية) ٢–٤ أكتوبر ٢٠٢٧.'),
('devopsdays-cairo-2027','dev','DevOpsDays Cairo 2027','DevOpsDays Cairo 2027','2027-09-25',null,'الجيزة','Creativa Innovation Hub — الجيزة','unknown','مفيش سعر معلن على صفحة الفعالية','https://devopsdays.org/events/2027-cairo/welcome/','devopsdays.org — الصفحة الرسمية','https://devopsdays.org/events/2027-cairo/welcome/','السنة العاشرة على التوالي، بتنظيم ITIDA/SECC.'),
('cairo-ict-2027','dev','Cairo ICT 2027 (الدورة 31)','Cairo ICT 2027','2027-11-07','2027-11-10','القاهرة الجديدة','مركز مصر للمعارض الدولية (EIEC)','free','موقع المعرض: تصريح الزيارة التجارية مجاني','https://cairoict.com/','الموقع الرسمي','https://cairoict.com/visit','أكبر معرض تكنولوجيا في الشرق الأوسط وأفريقيا — ١٨٤ ألف زائر في دورة ٢٠٢٦.'),
('egy-fabric-yarn-2027','materials','إيجيبت فابريك آند يارن — الأقمشة والغزل والإكسسوارات','Egypt Fabric & Yarn Expo','2027-12-02','2027-12-05','القاهرة','مركز القاهرة الدولي للمؤتمرات والمعارض (CICC)','unknown','مفيش سعر دخول معلن على الموقع','https://egystitchandtex.com/fabrics/','الموقع الرسمي','https://egystitchandtex.com/fabrics/','المعرض الدولي للأقمشة والغزل وإكسسوارات الملابس.')
on conflict (id) do update set
  field=excluded.field, title_ar=excluded.title_ar, title_en=excluded.title_en,
  starts_on=excluded.starts_on, ends_on=excluded.ends_on, city=excluded.city, venue=excluded.venue,
  fee=excluded.fee, fee_note=excluded.fee_note, url=excluded.url,
  source_name=excluded.source_name, source_url=excluded.source_url, note=excluded.note,
  active=true, updated_at=now();

-- monthly tick: close events that already ended (no row is deleted, active just goes false)
create or replace function public.biz_events_tick()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare n int;
begin
  update public.biz_events
     set active = false, updated_at = now()
   where active = true and coalesce(ends_on, starts_on) < current_date;
  get diagnostics n = row_count;
  return jsonb_build_object('ok', true, 'closed', n, 'ran_at', now());
end $$;
revoke all on function public.biz_events_tick() from public, anon, authenticated;

select cron.unschedule('masar-biz-events-daily') where exists (select 1 from cron.job where jobname='masar-biz-events-daily');
select cron.unschedule('masar-biz-events-monthly') where exists (select 1 from cron.job where jobname='masar-biz-events-monthly');
select cron.schedule('masar-biz-events-monthly','25 4 1 * *','select public.biz_events_tick()');
