-- Daily Challenge anonymous community stats (optional offline-safe sync)
create table if not exists public.daily_results (
  id uuid primary key default gen_random_uuid(),
  daily_date date not null,
  device_id text not null,
  solved boolean not null,
  moves integer not null check (moves >= 0),
  stars integer not null check (stars between 0 and 3),
  attempts integer not null check (attempts >= 1),
  created_at timestamptz not null default now(),
  constraint daily_results_date_device_unique unique (daily_date, device_id)
);

alter table public.daily_results enable row level security;

drop policy if exists "daily_results_insert_anon" on public.daily_results;
create policy "daily_results_insert_anon"
  on public.daily_results
  for insert
  to anon, authenticated
  with check (true);

create or replace function public.get_daily_solve_rate(p_date date)
returns table (
  total_count integer,
  solved_count integer,
  solve_rate_pct integer
)
language sql
security definer
set search_path = public
as $$
  with agg as (
    select
      count(*)::integer as total_count,
      count(*) filter (where solved)::integer as solved_count
    from public.daily_results
    where daily_date = p_date
  )
  select
    total_count,
    solved_count,
    case
      when total_count < 5 then null
      else round((solved_count::numeric / total_count::numeric) * 100)::integer
    end as solve_rate_pct
  from agg;
$$;

grant execute on function public.get_daily_solve_rate(date) to anon, authenticated;
