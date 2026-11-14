-- Migration: 20261115000000_create_analytics_events.sql
-- Description: In-house lightweight analytics events table for FourAndSquare

create table if not exists analytics_events (
  id          uuid primary key default gen_random_uuid(),
  session_id  text not null,
  user_id     text,                      -- null si non connecté
  event_name  text not null,
  properties  jsonb default '{}',
  created_at  timestamptz default now()
);

-- Index pour les requêtes fréquentes
create index if not exists idx_analytics_events_name_time on analytics_events (event_name, created_at);
create index if not exists idx_analytics_events_session on analytics_events (session_id);

-- Row Level Security : insertion publique, lecture interdite côté client
alter table analytics_events enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'analytics_events'
    and policyname = 'insert_only'
  ) then
    create policy "insert_only" on analytics_events for insert with check (true);
  end if;
end
$$;

