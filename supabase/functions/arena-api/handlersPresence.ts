import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import { requirePlayer } from './auth.ts';
import { skipArenaTurn } from './engine.ts';
import { ArenaApiError, jsonResponse } from './http.ts';
import { fetchPlayerById, fetchRoomById, resolveRole, settleRoom } from './matchHelpers.ts';
import {
  HEARTBEAT_STALE_MS,
  MAX_CONSECUTIVE_TIMEOUTS,
  RECONNECT_GRACE_SECONDS,
  type PlayerId,
  type RoomRow,
} from './types.ts';

function isGraceExpired(room: RoomRow, nowMs: number): boolean {
  return Boolean(
    room.disconnected_player &&
    room.disconnect_deadline_at &&
    nowMs >= Date.parse(room.disconnect_deadline_at),
  );
}

async function settleDisconnect(supabase: SupabaseClient, room: RoomRow): Promise<RoomRow> {
  const dcRole = room.disconnected_player ?? 'player1';
  const winner: PlayerId = dcRole === 'player1' ? 'player2' : 'player1';
  return settleRoom({
    room,
    nextState: room.game_state,
    timeouts: room.consecutive_timeouts,
    endReason: 'forfeitDisconnect',
    winner,
    supabase,
  });
}

async function advanceTurnAfterTimeout(
  supabase: SupabaseClient,
  room: RoomRow,
  nextTimeouts: Record<PlayerId, number>,
  nowMs: number,
): Promise<RoomRow> {
  const nextState = skipArenaTurn(room.game_state);
  const nextDeadline = new Date(nowMs + room.turn_seconds * 1000).toISOString();
  const { data: updated, error } = await supabase
    .from('arena_rooms')
    .update({
      game_state: nextState,
      active_player: nextState.activePlayer,
      moves_count: nextState.movesCount,
      consecutive_timeouts: nextTimeouts,
      turn_deadline_at: nextDeadline,
      state_version: room.state_version + 1,
      updated_at: new Date().toISOString(),
    })
    .eq('id', room.id)
    .eq('state_version', room.state_version)
    .select('*')
    .maybeSingle();
  if (error) throw new ArenaApiError(error.message, 500);
  return (updated as RoomRow | null) ?? (await fetchRoomById(room.id, supabase));
}

export async function handleClaimTimeout(
  req: Request,
  body: Record<string, unknown>,
  supabase: SupabaseClient,
): Promise<Response> {
  const player = await requirePlayer(req, body, supabase);
  const roomId = typeof body.roomId === 'string' ? body.roomId : '';
  if (!roomId) throw new ArenaApiError('MISSING_ROOM_ID', 400);

  const room = await fetchRoomById(roomId, supabase);
  resolveRole(room, player.id);
  const nowMs = Date.now();

  if (room.status !== 'playing') {
    return jsonResponse({
      room,
      player: await fetchPlayerById(player.id, supabase),
      serverNow: new Date().toISOString(),
    });
  }
  if (isGraceExpired(room, nowMs)) {
    const settled = await settleDisconnect(supabase, room);
    return jsonResponse({
      room: settled,
      player: await fetchPlayerById(player.id, supabase),
      serverNow: new Date().toISOString(),
    });
  }
  if (!room.turn_deadline_at || nowMs < Date.parse(room.turn_deadline_at) - 250) {
    return jsonResponse({
      room,
      player: await fetchPlayerById(player.id, supabase),
      serverNow: new Date().toISOString(),
    });
  }

  const timedOutRole = room.active_player;
  const nextCount = (room.consecutive_timeouts[timedOutRole] ?? 0) + 1;
  const nextTimeouts = { ...room.consecutive_timeouts, [timedOutRole]: nextCount };

  const nextRoom =
    nextCount >= MAX_CONSECUTIVE_TIMEOUTS
      ? await settleRoom({
          room,
          nextState: room.game_state,
          timeouts: nextTimeouts,
          endReason: 'forfeitTimeout',
          winner: timedOutRole === 'player1' ? 'player2' : 'player1',
          supabase,
        })
      : await advanceTurnAfterTimeout(supabase, room, nextTimeouts, nowMs);

  return jsonResponse({
    room: nextRoom,
    player: await fetchPlayerById(player.id, supabase),
    serverNow: new Date().toISOString(),
  });
}

function computeDisconnectPatch(room: RoomRow, role: PlayerId, nowMs: number) {
  const oppRole: PlayerId = role === 'player1' ? 'player2' : 'player1';
  const oppLastSeen = oppRole === 'player1' ? room.host_last_seen_at : room.guest_last_seen_at;
  let disconnectedPlayer = room.disconnected_player === role ? null : room.disconnected_player;
  let disconnectDeadline = room.disconnected_player === role ? null : room.disconnect_deadline_at;

  const oppStale = oppLastSeen && nowMs - Date.parse(oppLastSeen) >= HEARTBEAT_STALE_MS;
  if (oppStale && !disconnectedPlayer) {
    disconnectedPlayer = oppRole;
    disconnectDeadline = new Date(nowMs + RECONNECT_GRACE_SECONDS * 1000).toISOString();
  }
  return { disconnectedPlayer, disconnectDeadline };
}

export async function handleHeartbeat(
  req: Request,
  body: Record<string, unknown>,
  supabase: SupabaseClient,
): Promise<Response> {
  const player = await requirePlayer(req, body, supabase);
  const roomId = typeof body.roomId === 'string' ? body.roomId : '';
  if (!roomId) throw new ArenaApiError('MISSING_ROOM_ID', 400);

  const room = await fetchRoomById(roomId, supabase);
  const role = resolveRole(room, player.id);
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  if (room.status !== 'playing') return jsonResponse({ room, serverNow: nowIso });

  const dc = computeDisconnectPatch(room, role, nowMs);
  if (
    dc.disconnectedPlayer &&
    dc.disconnectDeadline &&
    nowMs >= Date.parse(dc.disconnectDeadline)
  ) {
    const settled = await settleDisconnect(supabase, {
      ...room,
      disconnected_player: dc.disconnectedPlayer,
      disconnect_deadline_at: dc.disconnectDeadline,
    });
    return jsonResponse({ room: settled, serverNow: nowIso });
  }

  const seenKey = role === 'player1' ? 'host_last_seen_at' : 'guest_last_seen_at';
  const { data: updated } = await supabase
    .from('arena_rooms')
    .update({
      [seenKey]: nowIso,
      disconnected_player: dc.disconnectedPlayer,
      disconnect_deadline_at: dc.disconnectDeadline,
      updated_at: nowIso,
    })
    .eq('id', room.id)
    .select('*')
    .single();
  return jsonResponse({ room: (updated as RoomRow | null) ?? room, serverNow: nowIso });
}
