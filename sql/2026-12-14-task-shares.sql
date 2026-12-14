-- Shared tasks: one task shared with another person, with steps and progress.
-- Additive only: create table if not exists / add column / create or replace function.
-- Safe to re-run.

create table if not exists public.task_shares (
  token         text primary key default translate(encode(gen_random_bytes(9),'base64'),'+/=','xyz'),
  task_id       text not null,
  owner_id      uuid not null references auth.users(id) on delete cascade,
  invited_email text,
  role          text not null default 'view' check (role in ('view','edit')),
  created_at    timestamptz not null default now(),
  expires_at    timestamptz,
  revoked       boolean not null default false
);
create index if not exists task_shares_task_idx on public.task_shares(task_id);

create table if not exists public.task_steps (
  id         uuid primary key default gen_random_uuid(),
  task_id    text not null,
  pos        int  not null default 0,
  text       text not null,
  done       boolean not null default false,
  done_by    uuid,
  done_at    timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists task_steps_task_idx on public.task_steps(task_id, pos);

alter table public.task_shares enable row level security;
alter table public.task_steps  enable row level security;

drop policy if exists task_shares_owner on public.task_shares;
create policy task_shares_owner on public.task_shares
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists task_steps_owner on public.task_steps;
create policy task_steps_owner on public.task_steps
  for all using (exists (select 1 from public.tasks t where t.id = task_steps.task_id and t.user_id = auth.uid()))
  with check (exists (select 1 from public.tasks t where t.id = task_steps.task_id and t.user_id = auth.uid()));

-- Public read: anyone holding the token sees only that task's title, steps and progress.
create or replace function public.shared_task(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare r jsonb;
begin
  select jsonb_build_object(
    'title',       t.title,
    'due',         t.due,
    'priority',    t.pr,
    'done',        coalesce(t.done, false),
    'role',        s.role,
    'owner_name',  coalesce(p.name, ''),
    'steps',       coalesce((select jsonb_agg(jsonb_build_object('id', st.id, 'text', st.text, 'done', st.done) order by st.pos, st.created_at)
                             from public.task_steps st where st.task_id = t.id), '[]'::jsonb)
  ) into r
  from public.task_shares s
  join public.tasks t on t.id = s.task_id
  left join public.profiles p on p.id = s.owner_id
  where s.token = p_token
    and s.revoked = false
    and (s.expires_at is null or s.expires_at > now());
  return coalesce(r, '{}'::jsonb);
end $$;

revoke all on function public.shared_task(text) from public;
grant execute on function public.shared_task(text) to anon, authenticated;
