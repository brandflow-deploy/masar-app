-- Shared tasks v2: share to a specific account first, public link off by default,
-- optional recurring assignment and optional periodic summary. Additive only.

alter table public.task_shares add column if not exists invited_user_id uuid;
alter table public.task_shares add column if not exists public boolean not null default false;
alter table public.task_shares add column if not exists public_token text;
alter table public.task_shares add column if not exists repeat text not null default 'none';
alter table public.task_shares add column if not exists next_run date;
alter table public.task_shares add column if not exists summary text not null default 'none';
alter table public.task_shares add column if not exists last_summary date;
alter table public.task_shares add column if not exists last_reset date;
alter table public.task_shares alter column token set default replace(replace(encode(extensions.gen_random_bytes(9),'base64'),'/','x'),'+','y');

create index if not exists task_shares_invited_idx on public.task_shares(invited_user_id);
create index if not exists task_shares_email_idx on public.task_shares(lower(invited_email));
create unique index if not exists task_shares_public_token_idx on public.task_shares(public_token) where public_token is not null;

-- public read: only when the owner turned the link on and it has not expired
create or replace function public.shared_task(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  select jsonb_build_object(
    'title', t.title, 'due', t.due, 'priority', t.pr, 'done', coalesce(t.done,false),
    'role', 'view', 'owner_name', coalesce(p.name,''),
    'expires', s.expires_at,
    'steps', coalesce((select jsonb_agg(jsonb_build_object('id',st.id,'text',st.text,'done',st.done) order by st.pos, st.created_at)
                       from public.task_steps st where st.task_id = t.id), '[]'::jsonb)
  ) into r
  from public.task_shares s
  join public.tasks t on t.id = s.task_id
  left join public.profiles p on p.id = s.owner_id
  where s.public_token = p_token and s.public = true and s.revoked = false
    and (s.expires_at is null or s.expires_at > current_date);
  return coalesce(r, '{}'::jsonb);
end $$;
revoke all on function public.shared_task(text) from public;
grant execute on function public.shared_task(text) to anon, authenticated;

-- create a share for one account (email), optional public link / repeat / summary
create or replace function public.share_task_create(
  p_task text, p_email text, p_role text default 'view',
  p_public boolean default false, p_expires date default null,
  p_repeat text default 'none', p_summary text default 'none')
returns jsonb language plpgsql security definer set search_path = public as $$
declare tok text; ptok text; uid uuid; j jsonb;
begin
  if auth.uid() is null then return jsonb_build_object('ok',false,'why','sign in first'); end if;
  if not exists (select 1 from public.tasks t where t.id = p_task and t.user_id = auth.uid()) then
    return jsonb_build_object('ok',false,'why','not your task');
  end if;
  tok := replace(replace(encode(extensions.gen_random_bytes(9),'base64'),'/','x'),'+','y');
  if coalesce(p_public,false) then
    ptok := replace(replace(encode(extensions.gen_random_bytes(12),'base64'),'/','x'),'+','y');
  end if;
  select id into uid from public.profiles where lower(email) = lower(coalesce(p_email,'')) limit 1;
  insert into public.task_shares(token, task_id, owner_id, invited_email, invited_user_id, role,
                                 public, public_token, expires_at, repeat, next_run, summary)
  values (tok, p_task, auth.uid(), nullif(lower(coalesce(p_email,'')),''), uid, coalesce(nullif(p_role,''),'view'),
          coalesce(p_public,false), ptok, p_expires, coalesce(nullif(p_repeat,''),'none'),
          case coalesce(nullif(p_repeat,''),'none')
            when 'daily' then current_date + 1 when 'weekly' then current_date + 7
            when 'monthly' then current_date + 30 else null end,
          coalesce(nullif(p_summary,''),'none'))
  returning jsonb_build_object('ok',true,'token',tok,'public_token',ptok,'matched_account',uid is not null) into j;
  return j;
end $$;
revoke all on function public.share_task_create(text,text,text,boolean,date,text,text) from public;
grant execute on function public.share_task_create(text,text,text,boolean,date,text,text) to authenticated;

-- what other people shared with me
create or replace function public.shares_for_me()
returns jsonb language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  if auth.uid() is null then return '[]'::jsonb; end if;
  select coalesce(jsonb_agg(x), '[]'::jsonb) into r from (
    select jsonb_build_object(
      'token', s.token, 'task_id', s.task_id, 'role', s.role, 'repeat', s.repeat,
      'title', t.title, 'due', t.due, 'done', coalesce(t.done,false),
      'owner_name', coalesce(p.name,''), 'owner_email', coalesce(p.email,''),
      'progress_done', (select count(*) from public.task_steps st where st.task_id=t.id and st.done),
      'progress_total', (select count(*) from public.task_steps st where st.task_id=t.id),
      'steps', coalesce((select jsonb_agg(jsonb_build_object('id',st.id,'text',st.text,'done',st.done) order by st.pos, st.created_at)
                         from public.task_steps st where st.task_id=t.id), '[]'::jsonb)
    ) as x
    from public.task_shares s
    join public.tasks t on t.id = s.task_id
    left join public.profiles p on p.id = s.owner_id
    where s.revoked = false
      and (s.invited_user_id = auth.uid()
           or (s.invited_user_id is null and lower(s.invited_email) = lower(coalesce(auth.jwt()->>'email',''))))
    order by s.created_at desc
  ) q;
  return r;
end $$;
revoke all on function public.shares_for_me() from public;
grant execute on function public.shares_for_me() to authenticated;

-- the invited editor ticks a step
create or replace function public.share_step_toggle(p_token text, p_step uuid, p_done boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare tid text;
begin
  if auth.uid() is null then return jsonb_build_object('ok',false,'why','sign in first'); end if;
  select s.task_id into tid from public.task_shares s
   where s.token = p_token and s.revoked = false and s.role = 'edit'
     and (s.invited_user_id = auth.uid()
          or (s.invited_user_id is null and lower(s.invited_email) = lower(coalesce(auth.jwt()->>'email',''))));
  if tid is null then return jsonb_build_object('ok',false,'why','not allowed'); end if;
  update public.task_steps set done = coalesce(p_done,false), done_by = auth.uid(),
         done_at = case when p_done then now() else null end
   where id = p_step and task_id = tid;
  return jsonb_build_object('ok',true);
end $$;
revoke all on function public.share_step_toggle(text,uuid,boolean) from public;
grant execute on function public.share_step_toggle(text,uuid,boolean) to authenticated;
