-- Migration: 20261127000000_create_arena_tables.sql
-- Description: Arena private friend duels, escrow ledger, realtime match state, and quick chat

create table if not exists arena_players (
  id                    uuid primary key default gen_random_uuid(),
  auth_user_id          uuid unique,
  session_token_hash    text unique,
  pseudo                text not null check (char_length(pseudo) between 2 and 20),
  avatar_seed           text not null default 'player-1',
  coins                 integer not null default 0 check (coins >= 0),
  xp                    integer not null default 0 check (xp >= 0),
  rank_points           integer not null default 0 check (rank_points >= 0),
  welcome_chest_claimed boolean not null default false,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create table if not exists arena_rooms (
  id                     uuid primary key default gen_random_uuid(),
  code                   text not null unique check (code ~ '^[A-Z2-9]{4}$'),
  status                 text not null check (status in ('waiting', 'playing', 'finished', 'cancelled')),
  stake_tier             text not null check (stake_tier in ('friendly', 'discovery', 'classic', 'elite')),
  stake_amount           integer not null check (stake_amount >= 0),
  pot_amount             integer not null check (pot_amount >= 0),
  grid_size              integer not null check (grid_size in (5, 6, 8)),
  turn_seconds           integer not null check (turn_seconds in (10, 15, 20)),
  target_score           integer not null check (target_score in (0, 3, 5, 10)),
  host_id                uuid not null references arena_players(id),
  guest_id               uuid references arena_players(id),
  host_pseudo            text not null,
  host_avatar            text not null,
  guest_pseudo           text,
  guest_avatar           text,
  state_version          integer not null default 0,
  game_state             jsonb not null,
  active_player          text not null default 'player1' check (active_player in ('player1', 'player2')),
  moves_count            integer not null default 0,
  turn_deadline_at       timestamptz,
  consecutive_timeouts   jsonb not null default '{"player1":0,"player2":0}'::jsonb,
  host_last_seen_at      timestamptz,
  guest_last_seen_at     timestamptz,
  disconnected_player    text check (disconnected_player is null or disconnected_player in ('player1', 'player2')),
  disconnect_deadline_at timestamptz,
  end_reason             text,
  winner                 text check (winner is null or winner in ('player1', 'player2', 'draw')),
  settlement             jsonb,
  rematch_host_ready     boolean not null default false,
  rematch_guest_ready    boolean not null default false,
  rematch_room_code      text,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  finished_at            timestamptz
);

create index if not exists idx_arena_rooms_status on arena_rooms (status);
create index if not exists idx_arena_rooms_host on arena_rooms (host_id);
create index if not exists idx_arena_rooms_guest on arena_rooms (guest_id);

create table if not exists arena_moves (
  id                uuid primary key default gen_random_uuid(),
  room_id           uuid not null references arena_rooms(id) on delete cascade,
  move_index        integer not null,
  client_move_id    text not null,
  player_role       text not null check (player_role in ('player1', 'player2')),
  row_idx           integer not null,
  col_idx           integer not null,
  new_squares_count integer not null default 0,
  created_at        timestamptz not null default now(),
  unique (room_id, move_index),
  unique (room_id, client_move_id)
);

create table if not exists arena_chat_messages (
  id          uuid primary key default gen_random_uuid(),
  room_id     uuid not null references arena_rooms(id) on delete cascade,
  sender_id   uuid not null references arena_players(id),
  sender_role text not null check (sender_role in ('player1', 'player2')),
  message_id  text not null,
  created_at  timestamptz not null default now()
);

create index if not exists idx_arena_chat_room_time on arena_chat_messages (room_id, created_at desc);

create table if not exists arena_ledger (
  id            uuid primary key default gen_random_uuid(),
  room_id       uuid references arena_rooms(id) on delete set null,
  player_id     uuid not null references arena_players(id) on delete cascade,
  entry_type    text not null check (entry_type in (
    'bootstrap_sync',
    'offline_sync',
    'welcome_chest',
    'stake_lock',
    'stake_refund',
    'win_payout',
    'draw_refund'
  )),
  coins_delta   integer not null,
  xp_delta      integer not null default 0,
  balance_after integer not null check (balance_after >= 0),
  created_at    timestamptz not null default now(),
  unique (room_id, player_id, entry_type)
);

-- Enable RLS on all arena tables
alter table arena_players enable row level security;
alter table arena_rooms enable row level security;
alter table arena_moves enable row level security;
alter table arena_chat_messages enable row level security;
alter table arena_ledger enable row level security;

-- Read-only policies for public match sync & realtime; all writes go exclusively via service_role
do $$
begin
  if not exists (select 1 from pg_policies where tablename = 'arena_rooms' and policyname = 'select_arena_rooms') then
    create policy "select_arena_rooms" on arena_rooms for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'arena_moves' and policyname = 'select_arena_moves') then
    create policy "select_arena_moves" on arena_moves for select using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'arena_chat_messages' and policyname = 'select_arena_chat_messages') then
    create policy "select_arena_chat_messages" on arena_chat_messages for select using (true);
  end if;
end
$$;

-- Realtime publication for rooms and quick chat
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'arena_rooms'
  ) then
    alter publication supabase_realtime add table arena_rooms;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'arena_chat_messages'
  ) then
    alter publication supabase_realtime add table arena_chat_messages;
  end if;
end
$$;

-- Atomic room creation with stake escrow
create or replace function arena_create_room_tx(
  p_player_id uuid,
  p_code text,
  p_stake_tier text,
  p_stake_amount integer,
  p_min_xp integer,
  p_grid_size integer,
  p_turn_seconds integer,
  p_target_score integer,
  p_initial_state jsonb
)
returns arena_rooms
language plpgsql
security definer
set search_path = public
as $$
declare
  v_player arena_players%rowtype;
  v_room arena_rooms%rowtype;
  v_new_balance integer;
begin
  select * into v_player from arena_players where id = p_player_id for update;
  if not found then
    raise exception 'PLAYER_NOT_FOUND';
  end if;
  if v_player.xp < p_min_xp then
    raise exception 'INSUFFICIENT_XP';
  end if;
  if v_player.coins < p_stake_amount then
    raise exception 'INSUFFICIENT_COINS';
  end if;

  v_new_balance := v_player.coins - p_stake_amount;
  update arena_players
  set coins = v_new_balance, updated_at = now()
  where id = p_player_id;

  insert into arena_rooms (
    code, status, stake_tier, stake_amount, pot_amount,
    grid_size, turn_seconds, target_score,
    host_id, host_pseudo, host_avatar,
    game_state, host_last_seen_at
  ) values (
    p_code, 'waiting', p_stake_tier, p_stake_amount, p_stake_amount,
    p_grid_size, p_turn_seconds, p_target_score,
    p_player_id, v_player.pseudo, v_player.avatar_seed,
    p_initial_state, now()
  )
  returning * into v_room;

  if p_stake_amount > 0 then
    insert into arena_ledger (room_id, player_id, entry_type, coins_delta, xp_delta, balance_after)
    values (v_room.id, p_player_id, 'stake_lock', -p_stake_amount, 0, v_new_balance);
  end if;

  return v_room;
end;
$$;

-- Atomic room cancellation with stake refund
create or replace function arena_cancel_room_tx(
  p_room_id uuid,
  p_player_id uuid
)
returns arena_rooms
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room arena_rooms%rowtype;
  v_player arena_players%rowtype;
  v_new_balance integer;
begin
  select * into v_room from arena_rooms where id = p_room_id for update;
  if not found then
    raise exception 'ROOM_NOT_FOUND';
  end if;
  if v_room.host_id <> p_player_id then
    raise exception 'FORBIDDEN';
  end if;
  if v_room.status <> 'waiting' then
    raise exception 'ROOM_NOT_WAITING';
  end if;

  select * into v_player from arena_players where id = p_player_id for update;
  v_new_balance := v_player.coins + v_room.stake_amount;

  update arena_players
  set coins = v_new_balance, updated_at = now()
  where id = p_player_id;

  update arena_rooms
  set status = 'cancelled', updated_at = now(), finished_at = now()
  where id = p_room_id
  returning * into v_room;

  if v_room.stake_amount > 0 then
    insert into arena_ledger (room_id, player_id, entry_type, coins_delta, xp_delta, balance_after)
    values (v_room.id, p_player_id, 'stake_refund', v_room.stake_amount, 0, v_new_balance)
    on conflict (room_id, player_id, entry_type) do nothing;
  end if;

  return v_room;
end;
$$;

-- Atomic join room with guest stake lock
create or replace function arena_join_room_tx(
  p_code text,
  p_guest_id uuid,
  p_min_xp integer
)
returns arena_rooms
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room arena_rooms%rowtype;
  v_guest arena_players%rowtype;
  v_new_balance integer;
begin
  select * into v_room from arena_rooms where code = upper(trim(p_code)) for update;
  if not found then
    raise exception 'ROOM_NOT_FOUND';
  end if;
  if v_room.status <> 'waiting' then
    raise exception 'ROOM_NOT_AVAILABLE';
  end if;
  if v_room.host_id = p_guest_id then
    raise exception 'CANNOT_JOIN_OWN_ROOM';
  end if;

  select * into v_guest from arena_players where id = p_guest_id for update;
  if not found then
    raise exception 'PLAYER_NOT_FOUND';
  end if;
  if v_guest.xp < p_min_xp then
    raise exception 'INSUFFICIENT_XP';
  end if;
  if v_guest.coins < v_room.stake_amount then
    raise exception 'INSUFFICIENT_COINS';
  end if;

  v_new_balance := v_guest.coins - v_room.stake_amount;
  update arena_players
  set coins = v_new_balance, updated_at = now()
  where id = p_guest_id;

  update arena_rooms
  set status = 'playing',
      guest_id = p_guest_id,
      guest_pseudo = v_guest.pseudo,
      guest_avatar = v_guest.avatar_seed,
      pot_amount = v_room.stake_amount * 2,
      turn_deadline_at = now() + make_interval(secs => v_room.turn_seconds),
      host_last_seen_at = coalesce(v_room.host_last_seen_at, now()),
      guest_last_seen_at = now(),
      state_version = v_room.state_version + 1,
      updated_at = now()
  where id = v_room.id
  returning * into v_room;

  if v_room.stake_amount > 0 then
    insert into arena_ledger (room_id, player_id, entry_type, coins_delta, xp_delta, balance_after)
    values (v_room.id, p_guest_id, 'stake_lock', -v_room.stake_amount, 0, v_new_balance);
  end if;

  return v_room;
end;
$$;

-- Idempotent atomic room settlement (deadlock-free lock order)
create or replace function arena_settle_room_tx(
  p_room_id uuid,
  p_game_state jsonb,
  p_active_player text,
  p_moves_count integer,
  p_consecutive_timeouts jsonb,
  p_end_reason text,
  p_winner text,
  p_settlement jsonb,
  p_p1_payout integer,
  p_p1_xp integer,
  p_p2_payout integer,
  p_p2_xp integer
)
returns arena_rooms
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room arena_rooms%rowtype;
  v_p1 arena_players%rowtype;
  v_p2 arena_players%rowtype;
  v_first_id uuid;
  v_second_id uuid;
  v_p1_balance integer;
  v_p2_balance integer;
  v_entry_type text;
begin
  select * into v_room from arena_rooms where id = p_room_id for update;
  if not found then
    raise exception 'ROOM_NOT_FOUND';
  end if;
  if v_room.status = 'finished' then
    return v_room;
  end if;

  if v_room.guest_id is null then
    raise exception 'ROOM_HAS_NO_GUEST';
  end if;

  if v_room.host_id < v_room.guest_id then
    v_first_id := v_room.host_id;
    v_second_id := v_room.guest_id;
  else
    v_first_id := v_room.guest_id;
    v_second_id := v_room.host_id;
  end if;

  perform 1 from arena_players where id = v_first_id for update;
  perform 1 from arena_players where id = v_second_id for update;

  select * into v_p1 from arena_players where id = v_room.host_id;
  select * into v_p2 from arena_players where id = v_room.guest_id;

  v_p1_balance := v_p1.coins + greatest(0, p_p1_payout);
  v_p2_balance := v_p2.coins + greatest(0, p_p2_payout);

  update arena_players
  set coins = v_p1_balance,
      xp = v_p1.xp + greatest(0, p_p1_xp),
      updated_at = now()
  where id = v_room.host_id;

  update arena_players
  set coins = v_p2_balance,
      xp = v_p2.xp + greatest(0, p_p2_xp),
      updated_at = now()
  where id = v_room.guest_id;

  v_entry_type := case when p_winner = 'draw' then 'draw_refund' else 'win_payout' end;

  if p_p1_payout > 0 or p_p1_xp > 0 then
    insert into arena_ledger (room_id, player_id, entry_type, coins_delta, xp_delta, balance_after)
    values (v_room.id, v_room.host_id, v_entry_type, p_p1_payout, p_p1_xp, v_p1_balance)
    on conflict (room_id, player_id, entry_type) do nothing;
  end if;

  if p_p2_payout > 0 or p_p2_xp > 0 then
    insert into arena_ledger (room_id, player_id, entry_type, coins_delta, xp_delta, balance_after)
    values (v_room.id, v_room.guest_id, v_entry_type, p_p2_payout, p_p2_xp, v_p2_balance)
    on conflict (room_id, player_id, entry_type) do nothing;
  end if;

  update arena_rooms
  set status = 'finished',
      game_state = p_game_state,
      active_player = p_active_player,
      moves_count = p_moves_count,
      consecutive_timeouts = p_consecutive_timeouts,
      turn_deadline_at = null,
      disconnected_player = null,
      disconnect_deadline_at = null,
      end_reason = p_end_reason,
      winner = p_winner,
      settlement = p_settlement,
      state_version = v_room.state_version + 1,
      updated_at = now(),
      finished_at = now()
  where id = v_room.id
  returning * into v_room;

  return v_room;
end;
$$;

-- Atomic instant rematch creation when both players confirm
create or replace function arena_request_rematch_tx(
  p_room_id uuid,
  p_player_id uuid,
  p_new_code text,
  p_min_xp integer,
  p_initial_state jsonb
)
returns arena_rooms
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room arena_rooms%rowtype;
  v_new_room arena_rooms%rowtype;
  v_new_host arena_players%rowtype;
  v_new_guest arena_players%rowtype;
  v_first_id uuid;
  v_second_id uuid;
  v_host_ready boolean;
  v_guest_ready boolean;
  v_host_balance integer;
  v_guest_balance integer;
begin
  select * into v_room from arena_rooms where id = p_room_id for update;
  if not found then
    raise exception 'ROOM_NOT_FOUND';
  end if;
  if v_room.status <> 'finished' then
    raise exception 'ROOM_NOT_FINISHED';
  end if;
  if v_room.guest_id is null then
    raise exception 'ROOM_HAS_NO_GUEST';
  end if;
  if p_player_id <> v_room.host_id and p_player_id <> v_room.guest_id then
    raise exception 'FORBIDDEN';
  end if;

  v_host_ready := v_room.rematch_host_ready or (p_player_id = v_room.host_id);
  v_guest_ready := v_room.rematch_guest_ready or (p_player_id = v_room.guest_id);

  if v_room.rematch_room_code is not null then
    return v_room;
  end if;

  if not (v_host_ready and v_guest_ready) then
    update arena_rooms
    set rematch_host_ready = v_host_ready,
        rematch_guest_ready = v_guest_ready,
        state_version = v_room.state_version + 1,
        updated_at = now()
    where id = v_room.id
    returning * into v_room;
    return v_room;
  end if;

  -- Lock players in deterministic order; alternate starter (old guest becomes new host/player1)
  if v_room.host_id < v_room.guest_id then
    v_first_id := v_room.host_id;
    v_second_id := v_room.guest_id;
  else
    v_first_id := v_room.guest_id;
    v_second_id := v_room.host_id;
  end if;

  perform 1 from arena_players where id = v_first_id for update;
  perform 1 from arena_players where id = v_second_id for update;

  select * into v_new_host from arena_players where id = v_room.guest_id;
  select * into v_new_guest from arena_players where id = v_room.host_id;

  if v_new_host.xp < p_min_xp or v_new_guest.xp < p_min_xp then
    raise exception 'INSUFFICIENT_XP';
  end if;
  if v_new_host.coins < v_room.stake_amount or v_new_guest.coins < v_room.stake_amount then
    raise exception 'INSUFFICIENT_COINS';
  end if;

  v_host_balance := v_new_host.coins - v_room.stake_amount;
  v_guest_balance := v_new_guest.coins - v_room.stake_amount;

  update arena_players set coins = v_host_balance, updated_at = now() where id = v_new_host.id;
  update arena_players set coins = v_guest_balance, updated_at = now() where id = v_new_guest.id;

  insert into arena_rooms (
    code, status, stake_tier, stake_amount, pot_amount,
    grid_size, turn_seconds, target_score,
    host_id, guest_id, host_pseudo, host_avatar, guest_pseudo, guest_avatar,
    game_state, turn_deadline_at, host_last_seen_at, guest_last_seen_at
  ) values (
    p_new_code, 'playing', v_room.stake_tier, v_room.stake_amount, v_room.stake_amount * 2,
    v_room.grid_size, v_room.turn_seconds, v_room.target_score,
    v_new_host.id, v_new_guest.id, v_new_host.pseudo, v_new_host.avatar_seed,
    v_new_guest.pseudo, v_new_guest.avatar_seed,
    p_initial_state, now() + make_interval(secs => v_room.turn_seconds), now(), now()
  )
  returning * into v_new_room;

  if v_room.stake_amount > 0 then
    insert into arena_ledger (room_id, player_id, entry_type, coins_delta, xp_delta, balance_after)
    values
      (v_new_room.id, v_new_host.id, 'stake_lock', -v_room.stake_amount, 0, v_host_balance),
      (v_new_room.id, v_new_guest.id, 'stake_lock', -v_room.stake_amount, 0, v_guest_balance);
  end if;

  update arena_rooms
  set rematch_host_ready = true,
      rematch_guest_ready = true,
      rematch_room_code = v_new_room.code,
      state_version = v_room.state_version + 1,
      updated_at = now()
  where id = v_room.id
  returning * into v_room;

  return v_room;
end;
$$;

revoke all on function arena_create_room_tx(uuid, text, text, integer, integer, integer, integer, integer, jsonb) from public, anon, authenticated;
revoke all on function arena_cancel_room_tx(uuid, uuid) from public, anon, authenticated;
revoke all on function arena_join_room_tx(text, uuid, integer) from public, anon, authenticated;
revoke all on function arena_settle_room_tx(uuid, jsonb, text, integer, jsonb, text, text, jsonb, integer, integer, integer, integer) from public, anon, authenticated;
revoke all on function arena_request_rematch_tx(uuid, uuid, text, integer, jsonb) from public, anon, authenticated;

grant execute on function arena_create_room_tx(uuid, text, text, integer, integer, integer, integer, integer, jsonb) to service_role;
grant execute on function arena_cancel_room_tx(uuid, uuid) to service_role;
grant execute on function arena_join_room_tx(text, uuid, integer) to service_role;
grant execute on function arena_settle_room_tx(uuid, jsonb, text, integer, jsonb, text, text, jsonb, integer, integer, integer, integer) to service_role;
grant execute on function arena_request_rematch_tx(uuid, uuid, text, integer, jsonb) to service_role;
