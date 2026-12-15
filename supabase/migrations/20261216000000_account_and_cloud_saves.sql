-- Migration: 20261216000000_account_and_cloud_saves.sql
-- Description: Lot 6 — Invisible accounts (players, player_public), cloud saves (player_saves),
--              analytics_events.auth_user_id, and extended RGPD delete_player_data.

-- 1. Table players (1:1 with auth.users)
create table if not exists public.players (
  id uuid primary key references auth.users(id) on delete cascade,
  pseudo text,
  avatar_seed text,
  equipped_cosmetics jsonb not null default '{}'::jsonb,
  linked_provider text check (linked_provider is null or linked_provider in ('google')),
  app_version text,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

alter table public.players enable row level security;

drop policy if exists "players_select_own" on public.players;
create policy "players_select_own"
  on public.players for select
  using (auth.uid() = id);

drop policy if exists "players_insert_own" on public.players;
create policy "players_insert_own"
  on public.players for insert
  with check (auth.uid() = id);

drop policy if exists "players_update_own" on public.players;
create policy "players_update_own"
  on public.players for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Public projection for league and head-to-head
create or replace view public.player_public
with (security_invoker = false) as
select
  id,
  pseudo,
  avatar_seed,
  equipped_cosmetics
from public.players;

grant select on public.player_public to anon, authenticated;

-- 2. Table player_saves (cloud backup, max 256 KiB payload)
create table if not exists public.player_saves (
  player_id uuid primary key references public.players(id) on delete cascade,
  version integer not null default 1,
  payload jsonb not null,
  summary jsonb not null,
  device_id text not null,
  updated_at timestamptz not null default now(),
  constraint player_saves_payload_size check (pg_column_size(payload) <= 262144)
);

alter table public.player_saves enable row level security;

drop policy if exists "player_saves_select_own" on public.player_saves;
create policy "player_saves_select_own"
  on public.player_saves for select
  using (auth.uid() = player_id);

drop policy if exists "player_saves_insert_own" on public.player_saves;
create policy "player_saves_insert_own"
  on public.player_saves for insert
  with check (auth.uid() = player_id);

drop policy if exists "player_saves_update_own" on public.player_saves;
create policy "player_saves_update_own"
  on public.player_saves for update
  using (auth.uid() = player_id)
  with check (auth.uid() = player_id);

drop policy if exists "player_saves_delete_own" on public.player_saves;
create policy "player_saves_delete_own"
  on public.player_saves for delete
  using (auth.uid() = player_id);

-- 3. analytics_events.auth_user_id (nullable, device_id unchanged)
alter table public.analytics_events
  add column if not exists auth_user_id uuid;

create index if not exists idx_analytics_events_auth_user
  on public.analytics_events (auth_user_id)
  where auth_user_id is not null;

-- 4. Extend RGPD delete_player_data to players and player_saves
create or replace function public.delete_player_data(
  p_device_id text default null,
  p_player_id uuid default null,
  p_auth_user_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_device_id text := nullif(trim(p_device_id), '');
  v_target_player_id uuid := p_player_id;
  v_analytics_deleted integer := 0;
  v_feedback_deleted integer := 0;
  v_push_deleted integer := 0;
  v_daily_deleted integer := 0;
  v_chat_deleted integer := 0;
  v_rooms_host_anonymized integer := 0;
  v_rooms_guest_anonymized integer := 0;
  v_players_deleted integer := 0;
  v_account_saves_deleted integer := 0;
  v_accounts_deleted integer := 0;
begin
  if v_device_id is null and p_player_id is null and p_auth_user_id is null then
    raise exception 'AT_LEAST_ONE_IDENTIFIER_REQUIRED';
  end if;

  if v_target_player_id is null and p_auth_user_id is not null then
    select id into v_target_player_id
    from public.arena_players
    where auth_user_id = p_auth_user_id
    limit 1;
  end if;

  if v_device_id is not null then
    delete from public.analytics_events where device_id = v_device_id;
    get diagnostics v_analytics_deleted = row_count;

    delete from public.feedback_entries where device_id = v_device_id;
    get diagnostics v_feedback_deleted = row_count;

    delete from public.push_subscriptions where device_id = v_device_id;
    get diagnostics v_push_deleted = row_count;

    delete from public.daily_results where device_id = v_device_id;
    get diagnostics v_daily_deleted = row_count;
  end if;

  if v_target_player_id is not null then
    delete from public.arena_chat_messages where sender_id = v_target_player_id;
    get diagnostics v_chat_deleted = row_count;

    update public.arena_rooms
    set host_id = null,
        host_pseudo = 'deleted',
        host_avatar = 'deleted',
        status = case when status in ('waiting', 'ready') then 'cancelled' else status end,
        finished_at = case
          when status in ('waiting', 'ready') then coalesce(finished_at, now())
          else finished_at
        end,
        updated_at = now()
    where host_id = v_target_player_id;
    get diagnostics v_rooms_host_anonymized = row_count;

    update public.arena_rooms
    set guest_id = null,
        guest_pseudo = 'deleted',
        guest_avatar = 'deleted',
        updated_at = now()
    where guest_id = v_target_player_id;
    get diagnostics v_rooms_guest_anonymized = row_count;

    delete from public.arena_players where id = v_target_player_id;
    get diagnostics v_players_deleted = row_count;
  end if;

  if p_auth_user_id is not null then
    delete from public.analytics_events where auth_user_id = p_auth_user_id;
    delete from public.player_saves where player_id = p_auth_user_id;
    get diagnostics v_account_saves_deleted = row_count;

    delete from public.players where id = p_auth_user_id;
    get diagnostics v_accounts_deleted = row_count;
  end if;

  return jsonb_build_object(
    'analytics_events_deleted', v_analytics_deleted,
    'feedback_entries_deleted', v_feedback_deleted,
    'push_subscriptions_deleted', v_push_deleted,
    'daily_results_deleted', v_daily_deleted,
    'arena_chat_messages_deleted', v_chat_deleted,
    'arena_rooms_host_anonymized', v_rooms_host_anonymized,
    'arena_rooms_guest_anonymized', v_rooms_guest_anonymized,
    'arena_players_deleted', v_players_deleted,
    'player_saves_deleted', v_account_saves_deleted,
    'players_deleted', v_accounts_deleted
  );
end;
$$;
