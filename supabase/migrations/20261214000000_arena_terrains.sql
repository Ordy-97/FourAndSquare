-- Lot 5: Online terrains columns + rectangular/squareSizes RPC support on arena_rooms

alter table public.arena_rooms
  add column if not exists terrain_id text,
  add column if not exists grid_rows integer,
  add column if not exists grid_cols integer,
  add column if not exists square_sizes jsonb,
  add column if not exists min_app_version text not null default '0.1.0';

update public.arena_rooms
set
  grid_rows = coalesce(grid_rows, grid_size),
  grid_cols = coalesce(grid_cols, grid_size)
where grid_rows is null or grid_cols is null;

drop function if exists arena_create_room_tx(uuid, text, text, integer, integer, integer, integer, integer, jsonb);

create or replace function arena_create_room_tx(
  p_player_id uuid,
  p_code text,
  p_stake_tier text,
  p_stake_amount integer,
  p_min_xp integer,
  p_grid_size integer,
  p_turn_seconds integer,
  p_target_score integer,
  p_initial_state jsonb,
  p_terrain_id text default null,
  p_grid_rows integer default null,
  p_grid_cols integer default null,
  p_square_sizes jsonb default null,
  p_min_app_version text default '0.1.0'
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
    grid_size, terrain_id, grid_rows, grid_cols, square_sizes, min_app_version,
    turn_seconds, target_score,
    host_id, host_pseudo, host_avatar,
    game_state, host_last_seen_at
  ) values (
    p_code, 'waiting', p_stake_tier, p_stake_amount, p_stake_amount,
    p_grid_size, p_terrain_id, coalesce(p_grid_rows, p_grid_size), coalesce(p_grid_cols, p_grid_size),
    p_square_sizes, coalesce(p_min_app_version, '1.0.0'),
    p_turn_seconds, p_target_score,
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
  v_host_balance integer;
  v_guest_balance integer;
  v_both_ready boolean;
begin
  select * into v_room from arena_rooms where id = p_room_id for update;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  if v_room.status <> 'finished' then raise exception 'ROOM_NOT_FINISHED'; end if;
  if v_room.host_id <> p_player_id and v_room.guest_id <> p_player_id then
    raise exception 'FORBIDDEN';
  end if;
  if v_room.rematch_room_code is not null then
    return v_room;
  end if;

  if p_player_id = v_room.host_id then
    v_room.rematch_host_ready := true;
  else
    v_room.rematch_guest_ready := true;
  end if;

  v_both_ready := v_room.rematch_host_ready and v_room.rematch_guest_ready;
  if not v_both_ready then
    update arena_rooms
    set rematch_host_ready = v_room.rematch_host_ready,
        rematch_guest_ready = v_room.rematch_guest_ready,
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
    grid_size, terrain_id, grid_rows, grid_cols, square_sizes, min_app_version,
    turn_seconds, target_score,
    host_id, guest_id, host_pseudo, host_avatar, guest_pseudo, guest_avatar,
    game_state, turn_deadline_at, host_last_seen_at, guest_last_seen_at
  ) values (
    p_new_code, 'playing', v_room.stake_tier, v_room.stake_amount, v_room.stake_amount * 2,
    v_room.grid_size, v_room.terrain_id, v_room.grid_rows, v_room.grid_cols,
    v_room.square_sizes, v_room.min_app_version,
    v_room.turn_seconds, v_room.target_score,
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

revoke all on function arena_create_room_tx(uuid, text, text, integer, integer, integer, integer, integer, jsonb, text, integer, integer, jsonb, text) from public, anon, authenticated;
grant execute on function arena_create_room_tx(uuid, text, text, integer, integer, integer, integer, integer, jsonb, text, integer, integer, jsonb, text) to service_role;
