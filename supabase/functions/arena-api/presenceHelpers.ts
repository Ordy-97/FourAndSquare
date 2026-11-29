import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import { skipArenaTurn } from './engine.ts';
import { ArenaApiError } from './http.ts';
import { fetchRoomById, settleRoom } from './matchHelpers.ts';
import {
  HEARTBEAT_STALE_MS,
  RECONNECT_GRACE_SECONDS,
  type PlayerId,
  type RoomRow,
} from './types.ts';

export function isGraceExpired(room: RoomRow, nowMs: number): boolean {
  return Boolean(
    room.disconnected_player &&
    room.disconnect_deadline_at &&
    nowMs >= Date.parse(room.disconnect_deadline_at),
  );
}

export async function settleDisconnect(supabase: SupabaseClient, room: RoomRow): Promise<RoomRow> {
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

export async function advanceTurnAfterTimeout(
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

export function computeDisconnectPatch(room: RoomRow, role: PlayerId, nowMs: number) {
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
