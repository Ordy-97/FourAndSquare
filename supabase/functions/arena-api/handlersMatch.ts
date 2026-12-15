import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import { requirePlayer } from './auth.ts';
import { applyArenaMove } from './engine.ts';
import { ArenaApiError, jsonResponse } from './http.ts';
import { fetchPlayerById, fetchRoomById, resolveRole, settleRoom } from './matchHelpers.ts';
import type { PlayerId, RoomRow } from './types.ts';

function parseMovePayload(body: Record<string, unknown>) {
  const roomId = typeof body.roomId === 'string' ? body.roomId : '';
  const clientMoveId = typeof body.clientMoveId === 'string' ? body.clientMoveId : '';
  const row = typeof body.row === 'number' ? Math.floor(body.row) : -1;
  const col = typeof body.col === 'number' ? Math.floor(body.col) : -1;
  if (!roomId || !clientMoveId || row < 0 || col < 0) {
    throw new ArenaApiError('INVALID_MOVE_PAYLOAD', 400);
  }
  return { roomId, clientMoveId, row, col };
}

async function hasExistingMove(supabase: SupabaseClient, roomId: string, clientMoveId: string) {
  const { data } = await supabase
    .from('arena_moves')
    .select('id')
    .eq('room_id', roomId)
    .eq('client_move_id', clientMoveId)
    .maybeSingle();
  return Boolean(data);
}

async function persistOngoingMove(
  supabase: SupabaseClient,
  room: RoomRow,
  role: PlayerId,
  moved: ReturnType<typeof applyArenaMove>,
): Promise<RoomRow> {
  const nextTimeouts = { ...room.consecutive_timeouts, [role]: 0 };
  const deadline = new Date(Date.now() + room.turn_seconds * 1000).toISOString();
  const seenKey = role === 'player1' ? 'host_last_seen_at' : 'guest_last_seen_at';
  const clearDc = room.disconnected_player === role;

  const { data: updated, error } = await supabase
    .from('arena_rooms')
    .update({
      game_state: moved.state,
      active_player: moved.state.activePlayer,
      moves_count: moved.state.movesCount,
      consecutive_timeouts: nextTimeouts,
      turn_deadline_at: deadline,
      disconnected_player: clearDc ? null : room.disconnected_player,
      disconnect_deadline_at: clearDc ? null : room.disconnect_deadline_at,
      state_version: room.state_version + 1,
      updated_at: new Date().toISOString(),
      [seenKey]: new Date().toISOString(),
    })
    .eq('id', room.id)
    .eq('state_version', room.state_version)
    .select('*')
    .maybeSingle();

  if (error) throw new ArenaApiError(error.message, 500);
  if (!updated) throw new ArenaApiError('CONFLICT_RETRY', 409);
  return updated as RoomRow;
}

async function applyAndRecordMove(
  supabase: SupabaseClient,
  room: RoomRow,
  role: PlayerId,
  move: { readonly clientMoveId: string; readonly row: number; readonly col: number },
): Promise<RoomRow> {
  const moved = applyArenaMove(room.game_state, { row: move.row, col: move.col });
  const moveIndex = room.state_version;
  await supabase.from('arena_moves').insert({
    room_id: room.id,
    move_index: moveIndex,
    client_move_id: move.clientMoveId,
    player_role: role,
    row_idx: move.row,
    col_idx: move.col,
    new_squares_count: moved.newSquares.filter((sq) => sq.counted !== false).length,
  });

  const nextTimeouts = { ...room.consecutive_timeouts, [role]: 0 };
  if (moved.state.isGameOver && moved.state.endReason && moved.state.winner) {
    return settleRoom({
      room,
      nextState: moved.state,
      timeouts: nextTimeouts,
      endReason: moved.state.endReason,
      winner: moved.state.winner,
      supabase,
    });
  }
  return persistOngoingMove(supabase, room, role, moved);
}

export async function handleSubmitMove(
  req: Request,
  body: Record<string, unknown>,
  supabase: SupabaseClient,
): Promise<Response> {
  const player = await requirePlayer(req, body, supabase);
  const { roomId, clientMoveId, row, col } = parseMovePayload(body);
  const room = await fetchRoomById(roomId, supabase);
  const role = resolveRole(room, player.id);

  if (await hasExistingMove(supabase, room.id, clientMoveId)) {
    return jsonResponse({
      room,
      player: await fetchPlayerById(player.id, supabase),
      serverNow: new Date().toISOString(),
    });
  }
  if (room.status !== 'playing') throw new ArenaApiError('ROOM_NOT_PLAYING', 409);
  if (room.active_player !== role) throw new ArenaApiError('NOT_YOUR_TURN', 409);

  const resultRoom = await applyAndRecordMove(supabase, room, role, { clientMoveId, row, col });
  return jsonResponse({
    room: resultRoom,
    player: await fetchPlayerById(player.id, supabase),
    serverNow: new Date().toISOString(),
  });
}
