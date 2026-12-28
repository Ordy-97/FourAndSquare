-- DAILY-2 telemetry: track puzzle_id, family and hint_used on daily_results
-- and expose a service_role-only difficulty calibration report view.

alter table public.daily_results
  add column if not exists puzzle_id text,
  add column if not exists family text,
  add column if not exists hint_used boolean;

drop function if exists public.daily_submit_result(date, text, integer, integer, integer, integer);

create or replace function public.daily_submit_result(
  p_date date,
  p_device_id text,
  p_moves integer,
  p_stars integer,
  p_attempts integer,
  p_total_time_ms integer,
  p_puzzle_id text default null,
  p_family text default null,
  p_hint_used boolean default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_today date := (now() at time zone 'utc')::date;
  v_time integer;
  v_link uuid := v_uid;
begin
  if p_date is null or p_date < v_today - 1 or p_date > v_today + 1 then
    raise exception 'INVALID_DATE';
  end if;
  if p_device_id is null or length(p_device_id) < 8 or length(p_device_id) > 128 then
    raise exception 'INVALID_DEVICE';
  end if;
  if p_moves is null or p_moves not between 1 and 500
     or p_stars is null or p_stars not between 1 and 3
     or p_attempts is null or p_attempts not between 1 and 500 then
    raise exception 'INVALID_RESULT';
  end if;

  v_time := case when p_total_time_ms between 1 and 86400000 then p_total_time_ms else null end;

  if v_uid is not null and exists (
    select 1 from public.daily_results
    where daily_date = p_date and auth_user_id = v_uid and device_id <> p_device_id
  ) then
    v_link := null;
  end if;

  insert into public.daily_results (
    daily_date, device_id, solved, moves, stars, attempts, total_time_ms, auth_user_id,
    puzzle_id, family, hint_used
  )
  values (
    p_date, p_device_id, true, p_moves, p_stars, p_attempts, v_time, v_link,
    nullif(left(btrim(p_puzzle_id), 32), ''),
    nullif(left(btrim(p_family), 32), ''),
    p_hint_used
  )
  on conflict (daily_date, device_id) do update set
    auth_user_id = coalesce(public.daily_results.auth_user_id, excluded.auth_user_id),
    total_time_ms = coalesce(public.daily_results.total_time_ms, excluded.total_time_ms),
    puzzle_id = coalesce(public.daily_results.puzzle_id, excluded.puzzle_id),
    family = coalesce(public.daily_results.family, excluded.family),
    hint_used = coalesce(public.daily_results.hint_used, excluded.hint_used);

  return jsonb_build_object('ok', true, 'ranked', v_link is not null and v_time is not null);
end;
$$;

revoke all on function public.daily_submit_result(date, text, integer, integer, integer, integer, text, text, boolean)
  from public;
grant execute on function public.daily_submit_result(date, text, integer, integer, integer, integer, text, text, boolean)
  to anon, authenticated;

create or replace view public.daily_difficulty_report
with (security_invoker = true) as
select
  daily_date,
  puzzle_id,
  family,
  count(*)::integer as total_count,
  count(*) filter (where solved)::integer as solved_count,
  round((count(*) filter (where solved)::numeric / nullif(count(*), 0)::numeric) * 100, 1) as solve_rate_pct,
  percentile_cont(0.5) within group (order by attempts) as median_attempts,
  count(*) filter (where stars = 1)::integer as stars_1_count,
  count(*) filter (where stars = 2)::integer as stars_2_count,
  count(*) filter (where stars = 3)::integer as stars_3_count,
  round((count(*) filter (where stars = 1)::numeric / nullif(count(*) filter (where solved), 0)::numeric) * 100, 1) as stars_1_pct,
  round((count(*) filter (where stars = 2)::numeric / nullif(count(*) filter (where solved), 0)::numeric) * 100, 1) as stars_2_pct,
  round((count(*) filter (where stars = 3)::numeric / nullif(count(*) filter (where solved), 0)::numeric) * 100, 1) as stars_3_pct,
  count(*) filter (where hint_used is true)::integer as hint_used_count,
  round((count(*) filter (where hint_used is true)::numeric / nullif(count(*) filter (where solved), 0)::numeric) * 100, 1) as hint_used_pct
from public.daily_results
group by daily_date, puzzle_id, family
order by daily_date desc, family asc;

revoke all on public.daily_difficulty_report from public, anon, authenticated;
grant select on public.daily_difficulty_report to service_role;
