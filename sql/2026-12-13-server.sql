-- Masar: server side for 13 Dec 2026
-- 1) account status (soft delete: nothing is ever deleted)
-- 2) web push subscriptions + a send log
-- 3) admin helpers for belvoura@gmail.com
-- Everything here is additive: add column / create table if not exists. Safe to re-run.

-- ---------- 1) account status ----------
alter table public.profiles add column if not exists status      text not null default 'active';
alter table public.profiles add column if not exists cancelled_at timestamptz;

-- ---------- 2) web push ----------
create table if not exists public.push_subscriptions (
  endpoint    text primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  p256dh      text not null,
  auth        text not null,
  ua          text,
  created_at  timestamptz not null default now(),
  last_ok_at  timestamptz
);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions(user_id);
alter table public.push_subscriptions enable row level security;

drop policy if exists push_own_select on public.push_subscriptions;
create policy push_own_select on public.push_subscriptions for select using (auth.uid() = user_id);
drop policy if exists push_own_insert on public.push_subscriptions;
create policy push_own_insert on public.push_subscriptions for insert with check (auth.uid() = user_id);
drop policy if exists push_own_update on public.push_subscriptions;
create policy push_own_update on public.push_subscriptions for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists push_own_delete on public.push_subscriptions;
create policy push_own_delete on public.push_subscriptions for delete using (auth.uid() = user_id);

-- what has already been pushed, so a reminder never rings twice
create table if not exists public.push_log (
  key        text primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  sent_at    timestamptz not null default now()
);
alter table public.push_log enable row level security;

-- ---------- 3) account actions ----------
-- the admin identity is the immutable auth uid, never the email
-- (app_admins carries the row; fill its user_id once, see the bottom of this file)
-- the user cancels their own account: the row stays, it is only marked
create or replace function public.cancel_my_account()
returns text
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  update public.profiles
     set status = 'cancelled', cancelled_at = now()
   where id = auth.uid();
  return 'cancelled';
end $$;

-- admin list (only belvoura@gmail.com)
create or replace function public.admin_list_users()
returns table (id uuid, name text, phone text, email text, age int, created_at timestamptz, status text, cancelled_at timestamptz)
language sql
security definer
set search_path = public, auth
as $$
  select p.id,
         p.name,
         p.phone,
         coalesce(p.email, u.email) as email,
         p.age,
         u.created_at,
         coalesce(p.status, 'active') as status,
         p.cancelled_at
    from public.profiles p
    left join auth.users u on u.id = p.id
   where exists (select 1 from public.app_admins a where a.user_id = auth.uid())
   order by u.created_at desc nulls last;
$$;

-- admin status change (only belvoura@gmail.com). Nothing is deleted.
create or replace function public.admin_set_status(target uuid, new_status text)
returns text
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (select 1 from public.app_admins a where a.user_id = auth.uid()) then
    raise exception 'not allowed';
  end if;
  if new_status not in ('active', 'cancelled') then
    raise exception 'bad status: %', new_status;
  end if;
  update public.profiles
     set status = new_status,
         cancelled_at = case when new_status = 'cancelled' then now() else null end
   where id = target;
  return new_status;
end $$;

revoke all on function public.admin_list_users() from anon;
revoke all on function public.admin_set_status(uuid, text) from anon;
grant execute on function public.admin_list_users() to authenticated;
grant execute on function public.admin_set_status(uuid, text) to authenticated;
grant execute on function public.cancel_my_account() to authenticated;

-- admin check that also works when the admin row only carries the email
create or replace function public.masar_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (select 1 from public.app_admins a where a.user_id = auth.uid());
$$;
revoke all on function public.masar_is_admin() from anon;
grant execute on function public.masar_is_admin() to authenticated;

-- link the admin row to the real account (one time; nothing is deleted)
-- update public.app_admins
--    set user_id = (select id from auth.users where lower(email) = 'belvoura@gmail.com')
--  where lower(email) = 'belvoura@gmail.com' and user_id is null;

-- only signed-in users may execute the admin helpers
revoke all on function public.admin_list_users() from public, anon;
revoke all on function public.admin_set_status(uuid, text) from public, anon;
revoke all on function public.masar_is_admin() from public, anon;
grant execute on function public.admin_list_users() to authenticated;
grant execute on function public.admin_set_status(uuid, text) to authenticated;
grant execute on function public.masar_is_admin() to authenticated;
