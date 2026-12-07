import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import { computeSettlement } from './engine.ts';
import { ArenaApiError } from './http.ts';
import type { ArenaEndReason, ArenaGameState, PlayerId, RoomRow } from './types.ts';

const PLAYER_COLUMNS =
  'id, auth_user_id, pseudo, avatar_seed, coins, xp, rank_points, welcome_chest_claimed, is_arena_unlocked';

export function resolveRole(room: RoomRow, playerId: string): PlayerId {
  if (room.host_id === playerId) return 'player1';
  if (room.guest_id === playerId) return 'player2';
  throw new ArenaApiError('FORBIDDEN', 403);
}

export async function fetchRoomById(roomId: string, supabase: SupabaseClient): Promise<RoomRow> {
  const { data, error } = await supabase
    .from('arena_rooms')
    .select('*')
    .eq('id', roomId)
    .maybeSingle();
  if (error) throw new ArenaApiError(error.message, 500);
  if (!data) throw new ArenaApiError('ROOM_NOT_FOUND', 404);
  return data as RoomRow;
}

export async function fetchPlayerById(playerId: string, supabase: SupabaseClient) {
  const { data } = await supabase
    .from('arena_players')
    .select(PLAYER_COLUMNS)
    .eq('id', playerId)
    .single();
  return data;
}

export interface SettleRoomParams {
  readonly room: RoomRow;
  readonly nextState: ArenaGameState;
  readonly timeouts: Record<PlayerId, number>;
  readonly endReason: ArenaEndReason;
  readonly winner: PlayerId | 'draw';
  readonly supabase: SupabaseClient;
}

export async function settleRoom(params: SettleRoomParams): Promise<RoomRow> {
  const { room, nextState, timeouts, endReason, winner, supabase } = params;
  const settlement = computeSettlement(room.stake_tier, winner, nextState.scores, endReason);
  const finalizedState: ArenaGameState = {
    ...nextState,
    isGameOver: true,
    endReason,
    winner,
  };
  const { data, error } = await supabase.rpc('arena_settle_room_tx', {
    p_room_id: room.id,
    p_game_state: finalizedState,
    p_active_player: finalizedState.activePlayer,
    p_moves_count: finalizedState.movesCount,
    p_consecutive_timeouts: timeouts,
    p_end_reason: endReason,
    p_winner: winner,
    p_settlement: settlement,
    p_p1_payout: settlement.player1.coinsPayout,
    p_p1_xp: settlement.player1.xpGain,
    p_p2_payout: settlement.player2.coinsPayout,
    p_p2_xp: settlement.player2.xpGain,
  });
  if (error || !data) throw new ArenaApiError(error?.message ?? 'SETTLE_FAILED', 500);
  return data as RoomRow;
}
