-- Migration: 20261202020000_onboarding_funnel_view.sql
-- Description: Onboarding funnel view for levels 1..6 (service_role read-only)

create or replace view public.onboarding_funnel
with (security_invoker = true)
as
with onboarding_levels as (
  select 'level-' || g.n::text as level_id, g.n as level_number
  from generate_series(1, 6) as g(n)
),
level_events as (
  select
    ol.level_id,
    ol.level_number,
    count(*) filter (where ae.event_name = 'level_started') as starts_count,
    count(*) filter (where ae.event_name = 'level_completed') as wins_count,
    count(*) filter (where ae.event_name = 'level_failed') as failures_count,
    percentile_cont(0.5) within group (
      order by (ae.properties->>'timeToFirstSquareMs')::numeric
    ) filter (
      where ae.event_name = 'first_square'
        and (ae.properties->>'timeToFirstSquareMs') ~ '^\d+(\.\d+)?$'
    ) as median_time_to_first_square_ms,
    percentile_cont(0.5) within group (
      order by (ae.properties->>'aimlessMoves')::numeric
    ) filter (
      where ae.event_name in ('level_completed', 'level_failed')
        and (ae.properties->>'aimlessMoves') ~ '^\d+(\.\d+)?$'
    ) as median_aimless_moves
  from onboarding_levels ol
  left join public.analytics_events ae
    on ae.properties->>'levelId' = ol.level_id
    and ae.event_name in ('level_started', 'level_completed', 'level_failed', 'first_square')
  group by ol.level_id, ol.level_number
)
select
  level_id,
  level_number,
  starts_count,
  wins_count,
  failures_count,
  round(median_time_to_first_square_ms::numeric, 1) as median_time_to_first_square_ms,
  round(median_aimless_moves::numeric, 1) as median_aimless_moves
from level_events
order by level_number;

revoke all on public.onboarding_funnel from public, anon, authenticated;
grant select on public.onboarding_funnel to service_role;
