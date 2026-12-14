-- Periodic summary of a shared task, delivered as a push through the existing
-- push-reminders function: due_reminders() also returns one summary row per share
-- when its week/month comes round. Dedupe rides on push_log, like task reminders.
create or replace function public.due_reminders(lead_minutes integer DEFAULT 60, look_back_minutes integer DEFAULT 120)
returns table(task_id text, user_id uuid, title text, log_key text)
language sql
security definer
set search_path to 'public'
as $function$
  with t as (
    select tk.id, tk.user_id, tk.title, tk.due, coalesce(nullif(tk.time, ''), '09:00')::time as at
      from public.tasks tk
     where tk.done = false
       and tk.due is not null
  ), c as (
    select t.*, ((t.due + t.at) at time zone 'Africa/Cairo') as fire_at
      from t
  ), rem as (
    select c.id::text as task_id, c.user_id, c.title,
           c.id::text || '|' || c.due::text || '|' || c.at::text as log_key
      from c
     where c.fire_at - make_interval(mins => lead_minutes) <= now()
       and c.fire_at - make_interval(mins => lead_minutes) >  now() - make_interval(mins => look_back_minutes)
  ), sh as (
    select s.token, s.task_id, s.owner_id, s.invited_user_id, s.summary, s.created_at, s.last_summary,
           tk.title,
           (select count(*) from public.task_steps st where st.task_id = s.task_id) as total,
           (select count(*) from public.task_steps st where st.task_id = s.task_id and st.done) as done
      from public.task_shares s
      join public.tasks tk on tk.id = s.task_id
     where s.revoked = false and s.summary <> 'none'
  ), shdue as (
    select * from sh
     where case summary
             when 'weekly'  then current_date - coalesce(last_summary, created_at::date) >= 7
             when 'monthly' then current_date - coalesce(last_summary, created_at::date) >= 30
             else false end
  ), sums as (
    select task_id, owner_id as user_id,
           case when total = 0 then 'ملخص «' || title || '»: لسه مفيش خطوات متسجلة'
                else 'ملخص «' || title || '»: ' || done || ' من ' || total || ' خطوة اتحققت' end as title,
           'shsum|' || token || '|' || case summary when 'weekly' then to_char(current_date,'IYYY-IW') else to_char(current_date,'YYYY-MM') end as log_key
      from shdue
    union all
    select task_id, invited_user_id as user_id,
           case when total = 0 then 'ملخص مهمة مشتركة «' || title || '»: لسه مفيش خطوات متسجلة'
                else 'ملخص مهمة مشتركة «' || title || '»: ' || done || ' من ' || total || ' خطوة اتحققت' end as title,
           'shsum2|' || token || '|' || case summary when 'weekly' then to_char(current_date,'IYYY-IW') else to_char(current_date,'YYYY-MM') end as log_key
      from shdue
     where invited_user_id is not null
  )
  select * from rem
   where not exists (select 1 from public.push_log l where l.key = rem.log_key)
  union all
  select * from sums
   where not exists (select 1 from public.push_log l where l.key = sums.log_key);
$function$;

revoke all on function public.due_reminders(integer, integer) from public, anon, authenticated;
