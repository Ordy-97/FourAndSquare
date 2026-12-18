import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import { generateRoomCode, requirePlayer } from './auth.ts';
import { createArenaGameState } from './engine.ts';
import { ArenaApiError, jsonResponse } from './http.ts';
import { fetchPlayerById, fetchRoomById, resolveRole, settleRoom } from './matchHelpers.ts';
import { STAKE_TIERS, type RoomRow } from './types.ts';

async function respondRoom(supabase: SupabaseClient, room: RoomRow, playerId: string) {
  return jsonResponse({
    room,
    player: await fetchPlayerById(playerId, supabase),
    serverNow: new Date().toISOString(),
  });
}

export async function handleAbandonMatch(
  req: Request,
  body: Record<string, unknown>,
  supabase: SupabaseClient,
): Promise<Response> {
  const player = await requirePlayer(req, body, supabase);
  const roomId = typeof body.roomId === 'string' ? body.roomId : '';
  if (!roomId) throw new ArenaApiError('MISSING_ROOM_ID', 400);
  const room = await fetchRoomById(roomId, supabase);
  const role = resolveRole(room, player.id);

  if (room.status === 'finished') return respondRoom(supabase, room, player.id);
  if (room.status !== 'playing' && room.status !== 'ready') {
    throw new ArenaApiError('ROOM_NOT_PLAYING', 409);
  }

  const settled = await settleRoom({
    room,
    nextState: room.game_state,
    timeouts: room.consecutive_timeouts,
    endReason: 'abandon',
    winner: role === 'player1' ? 'player2' : 'player1',
    supabase,
  });
  return respondRoom(supabase, settled, player.id);
}

function buildRematchState(room: RoomRow) {
  return createArenaGameState(room.grid_size, room.turn_seconds, room.target_score, {
    gridRows: room.grid_rows ?? room.grid_size,
    gridCols: room.grid_cols ?? room.grid_size,
    squareSizes: room.square_sizes ?? undefined,
  });
}

export async function handleRequestRematch(
  req: Request,
  body: Record<string, unknown>,
  supabase: SupabaseClient,
): Promise<Response> {
  const player = await requirePlayer(req, body, supabase);
  const roomId = typeof body.roomId === 'string' ? body.roomId : '';
  if (!roomId) throw new ArenaApiError('MISSING_ROOM_ID', 400);
  const room = await fetchRoomById(roomId, supabase);
  resolveRole(room, player.id);

  const tier = STAKE_TIERS[room.stake_tier];
  const newState = buildRematchState(room);
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const { data, error } = await supabase.rpc('arena_request_rematch_tx', {
      p_room_id: room.id,
      p_player_id: player.id,
      p_new_code: generateRoomCode(),
      p_min_xp: tier.minXp,
      p_initial_state: newState,
    });
    if (!error && data) return respondRoom(supabase, data as RoomRow, player.id);
    if (!error?.message.includes('duplicate key')) {
      throw new ArenaApiError(error?.message ?? 'REMATCH_FAILED', 400);
    }
  }
  throw new ArenaApiError('REMATCH_CODE_COLLISION', 500);
}
