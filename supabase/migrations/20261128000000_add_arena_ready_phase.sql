-- Migration: 20261128000000_add_arena_ready_phase.sql
-- Description: Add pre-match 'ready' duel face-off phase before live match timer starts

alter table arena_rooms drop constraint if exists arena_rooms_status_check;

alter table arena_rooms
  add constraint arena_rooms_status_check
  check (status in ('waiting', 'ready', 'playing', 'finished', 'cancelled'));

alter table arena_rooms
  add column if not exists ready_host boolean not null default false,
  add column if not exists ready_guest boolean not null default false;

-- Update atomic join room so both players enter 'ready' duel screen before timer starts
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

-- Atomic player ready confirmation during pre-match duel screen
create or replace function arena_set_ready_tx(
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
  v_ready_host boolean;
  v_ready_guest boolean;
  v_both boolean;
begin
  select * into v_room from arena_rooms where id = p_room_id for update;
  if not found then
    raise exception 'ROOM_NOT_FOUND';
  end if;
  if p_player_id <> v_room.host_id and p_player_id <> v_room.guest_id then
    raise exception 'FORBIDDEN';
  end if;
  if v_room.status = 'playing' then
    return v_room;
  end if;
  if v_room.status <> 'ready' then
    raise exception 'ROOM_NOT_READY';
  end if;

  v_ready_host := v_room.ready_host or (v_room.host_id = p_player_id);
  v_ready_guest := v_room.ready_guest or (v_room.guest_id = p_player_id);
  v_both := v_ready_host and v_ready_guest;

  update arena_rooms
  set ready_host = v_ready_host,
      ready_guest = v_ready_guest,
      status = case when v_both then 'playing' else 'ready' end,
      turn_deadline_at = case
        when v_both then now() + make_interval(secs => v_room.turn_seconds)
        else null
      end,
      host_last_seen_at = case when v_both then now() else v_room.host_last_seen_at end,
      guest_last_seen_at = case when v_both then now() else v_room.guest_last_seen_at end,
      state_version = v_room.state_version + 1,
      updated_at = now()
  where id = v_room.id
  returning * into v_room;

  return v_room;
end;
$$;

revoke all on function arena_set_ready_tx(uuid, uuid) from public, anon, authenticated;
grant execute on function arena_set_ready_tx(uuid, uuid) to service_role;
