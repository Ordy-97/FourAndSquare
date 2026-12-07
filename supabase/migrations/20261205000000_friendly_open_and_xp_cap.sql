-- Migration: 20261205000000_friendly_open_and_xp_cap.sql
-- Description: Open friendly rooms without Arena unlock, gate staked rooms server-side, and cap friendly XP to 5 matches per UTC day

alter table arena_players
  add column if not exists is_arena_unlocked boolean not null default false;

update arena_players
set is_arena_unlocked = true
where xp >= 2530 and is_arena_unlocked = false;

create index if not exists idx_arena_rooms_friendly_finished
  on arena_rooms (finished_at desc)
  where stake_tier = 'friendly' and status = 'finished';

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
  if p_stake_tier <> 'friendly' then
    if not (v_player.is_arena_unlocked or v_player.xp >= 2530) then
      raise exception 'ARENA_LOCKED';
    end if;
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
  if v_room.stake_tier <> 'friendly' then
    if not (v_guest.is_arena_unlocked or v_guest.xp >= 2530) then
      raise exception 'ARENA_LOCKED';
    end if;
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
  set status = 'ready',
      ready_host = false,
      ready_guest = false,
      guest_id = p_guest_id,
      guest_pseudo = v_guest.pseudo,
      guest_avatar = v_guest.avatar_seed,
      pot_amount = v_room.stake_amount * 2,
      turn_deadline_at = null,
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
  v_p1_xp integer := greatest(0, p_p1_xp);
  v_p2_xp integer := greatest(0, p_p2_xp);
  v_settlement jsonb := p_settlement;
  v_today_start timestamptz := (date_trunc('day', now() at time zone 'utc') at time zone 'utc');
  v_p1_friendly_count integer := 0;
  v_p2_friendly_count integer := 0;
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

  if v_room.stake_tier = 'friendly' then
    select count(*) into v_p1_friendly_count
    from arena_rooms
    where stake_tier = 'friendly'
      and status = 'finished'
      and id <> v_room.id
      and finished_at >= v_today_start
      and (host_id = v_room.host_id or guest_id = v_room.host_id);

    select count(*) into v_p2_friendly_count
    from arena_rooms
    where stake_tier = 'friendly'
      and status = 'finished'
      and id <> v_room.id
      and finished_at >= v_today_start
      and (host_id = v_room.guest_id or guest_id = v_room.guest_id);

    if v_p1_friendly_count >= 5 then
      v_p1_xp := 0;
      v_settlement := jsonb_set(v_settlement, '{player1,xpGain}', '0'::jsonb, true);
    end if;
    if v_p2_friendly_count >= 5 then
      v_p2_xp := 0;
      v_settlement := jsonb_set(v_settlement, '{player2,xpGain}', '0'::jsonb, true);
    end if;
  end if;

  v_p1_balance := v_p1.coins + greatest(0, p_p1_payout);
  v_p2_balance := v_p2.coins + greatest(0, p_p2_payout);

  update arena_players
  set coins = v_p1_balance,
      xp = v_p1.xp + v_p1_xp,
      updated_at = now()
  where id = v_room.host_id;

  update arena_players
  set coins = v_p2_balance,
      xp = v_p2.xp + v_p2_xp,
      updated_at = now()
  where id = v_room.guest_id;

  v_entry_type := case when p_winner = 'draw' then 'draw_refund' else 'win_payout' end;

  if p_p1_payout > 0 or v_p1_xp > 0 then
    insert into arena_ledger (room_id, player_id, entry_type, coins_delta, xp_delta, balance_after)
    values (v_room.id, v_room.host_id, v_entry_type, p_p1_payout, v_p1_xp, v_p1_balance)
    on conflict (room_id, player_id, entry_type) do nothing;
  end if;

  if p_p2_payout > 0 or v_p2_xp > 0 then
    insert into arena_ledger (room_id, player_id, entry_type, coins_delta, xp_delta, balance_after)
    values (v_room.id, v_room.guest_id, v_entry_type, p_p2_payout, v_p2_xp, v_p2_balance)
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
      settlement = v_settlement,
      state_version = v_room.state_version + 1,
      updated_at = now(),
      finished_at = now()
  where id = v_room.id
  returning * into v_room;

  return v_room;
end;
$$;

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

  if v_room.stake_tier <> 'friendly' then
    if not (v_new_host.is_arena_unlocked or v_new_host.xp >= 2530)
       or not (v_new_guest.is_arena_unlocked or v_new_guest.xp >= 2530) then
      raise exception 'ARENA_LOCKED';
    end if;
  end if;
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
revoke all on function arena_join_room_tx(text, uuid, integer) from public, anon, authenticated;
revoke all on function arena_settle_room_tx(uuid, jsonb, text, integer, jsonb, text, text, jsonb, integer, integer, integer, integer) from public, anon, authenticated;
revoke all on function arena_request_rematch_tx(uuid, uuid, text, integer, jsonb) from public, anon, authenticated;

grant execute on function arena_create_room_tx(uuid, text, text, integer, integer, integer, integer, integer, jsonb) to service_role;
grant execute on function arena_join_room_tx(text, uuid, integer) to service_role;
grant execute on function arena_settle_room_tx(uuid, jsonb, text, integer, jsonb, text, text, jsonb, integer, integer, integer, integer) to service_role;
grant execute on function arena_request_rematch_tx(uuid, uuid, text, integer, jsonb) to service_role;
