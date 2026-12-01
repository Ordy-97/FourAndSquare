-- Migration: 20261201000000_feedback_entries.sql
-- Description: Player feedback & sentiment entries table with insert-only RLS and difficulty summary view

create table if not exists public.feedback_entries (
  id          uuid primary key default gen_random_uuid(),
  client_id   text not null unique,
  device_id   text not null,
  kind        text not null check (kind in ('survey', 'difficulty', 'manual')),
  sentiment   text check (sentiment is null or sentiment in ('negative', 'neutral', 'positive')),
  categories  text[] not null default '{}',
  message     text check (message is null or char_length(message) <= 500),
  context     jsonb not null default '{}'::jsonb,
  app_version text not null,
  created_at  timestamptz not null default now(),
  constraint chk_feedback_categories_count check (coalesce(array_length(categories, 1), 0) <= 5),
  constraint chk_feedback_categories_values check (
    categories <@ array['tooHard', 'bug', 'economy', 'idea', 'other']::text[]
  )
);

create index if not exists idx_feedback_entries_created_at
  on public.feedback_entries (created_at desc);

create index if not exists idx_feedback_entries_kind
  on public.feedback_entries (kind);

alter table public.feedback_entries enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'feedback_entries'
      and policyname = 'insert_only'
  ) then
    create policy "insert_only"
      on public.feedback_entries
      for insert
      with check (true);
  end if;
end
$$;

create or replace view public.feedback_difficulty_by_level as
select
  context->>'levelId' as level_id,
  count(*)::bigint as report_count,
  max(created_at) as last_reported_at
from public.feedback_entries
where kind = 'difficulty'
  and coalesce(context->>'levelId', '') <> ''
group by context->>'levelId'
order by report_count desc, level_id asc;

revoke all on public.feedback_difficulty_by_level from public, anon, authenticated;
grant select on public.feedback_difficulty_by_level to service_role;
