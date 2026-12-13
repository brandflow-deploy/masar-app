-- Masar: what the reminder sender asks for (additive, safe to re-run)
create or replace function public.due_reminders(lead_minutes int default 60, look_back_minutes int default 120)
returns table (task_id text, user_id uuid, title text, log_key text)
language sql
security definer
set search_path = public
as $$
  with t as (
    select tk.id, tk.user_id, tk.title, tk.due, coalesce(nullif(tk.time, ''), '09:00')::time as at
      from public.tasks tk
     where tk.done = false
       and tk.due is not null
  ), c as (
    select t.*, ((t.due + t.at) at time zone 'Africa/Cairo') as fire_at
      from t
  )
  select c.id::text,
         c.user_id,
         c.title,
         c.id::text || '|' || c.due::text || '|' || c.at::text as log_key
    from c
   where c.fire_at - make_interval(mins => lead_minutes) <= now()
     and c.fire_at - make_interval(mins => lead_minutes) >  now() - make_interval(mins => look_back_minutes)
     and not exists (
       select 1 from public.push_log l
        where l.key = c.id::text || '|' || c.due::text || '|' || c.at::text
     );
$$;

revoke all on function public.due_reminders(int, int) from anon, authenticated;
