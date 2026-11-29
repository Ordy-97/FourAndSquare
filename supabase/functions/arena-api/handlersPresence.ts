import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import { requirePlayer } from './auth.ts';
import { ArenaApiError, jsonResponse } from './http.ts';
import { fetchPlayerById, fetchRoomById, resolveRole, settleRoom } from './matchHelpers.ts';
import {
  advanceTurnAfterTimeout,
  computeDisconnectPatch,
  isGraceExpired,
  settleDisconnect,
} from './presenceHelpers.ts';
import { MAX_CONSECUTIVE_TIMEOUTS, type RoomRow } from './types.ts';

async function applyTimeoutClaim(
  supabase: SupabaseClient,
  room: RoomRow,
  nowMs: number,
): Promise<RoomRow> {
  if (room.status !== 'playing') return room;
  if (isGraceExpired(room, nowMs)) return settleDisconnect(supabase, room);
  if (!room.turn_deadline_at || nowMs < Date.parse(room.turn_deadline_at) - 250) return room;

  const timedOutRole = room.active_player;
  const nextCount = (room.consecutive_timeouts[timedOutRole] ?? 0) + 1;
  const nextTimeouts = { ...room.consecutive_timeouts, [timedOutRole]: nextCount };
  if (nextCount >= MAX_CONSECUTIVE_TIMEOUTS) {
    return settleRoom({
      room,
      nextState: room.game_state,
      timeouts: nextTimeouts,
      endReason: 'forfeitTimeout',
      winner: timedOutRole === 'player1' ? 'player2' : 'player1',
      supabase,
    });
  }
  return advanceTurnAfterTimeout(supabase, room, nextTimeouts, nowMs);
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
  const nextRoom = await applyTimeoutClaim(supabase, room, Date.now());
  return jsonResponse({
    room: nextRoom,
    player: await fetchPlayerById(player.id, supabase),
    serverNow: new Date().toISOString(),
  });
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
