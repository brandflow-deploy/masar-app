-- Recurring assignment: when a shared task's interval comes round, the steps start fresh
-- so the person gets it again as a new round. Additive only.
create or replace function public.share_repeat_tick()
returns jsonb language plpgsql security definer set search_path = public as $$
declare n int := 0; r record;
begin
  for r in select * from public.task_shares
            where revoked = false and repeat <> 'none'
              and (next_run is null or next_run <= current_date) loop
    update public.task_steps set done = false, done_by = null, done_at = null
     where task_id = r.task_id;
    update public.task_shares
       set last_reset = current_date,
           next_run = current_date + case r.repeat when 'daily' then 1 when 'weekly' then 7 else 30 end
     where token = r.token;
    n := n + 1;
  end loop;
  return jsonb_build_object('ok', true, 'reset', n);
end $$;
revoke all on function public.share_repeat_tick() from public, anon, authenticated;

select cron.unschedule('masar-share-repeat') where exists (select 1 from cron.job where jobname='masar-share-repeat');
select cron.schedule('masar-share-repeat','30 3 * * *','select public.share_repeat_tick()');
