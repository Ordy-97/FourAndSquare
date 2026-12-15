import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import { generateRoomCode, requirePlayer } from './auth.ts';
import { createArenaGameState } from './engine.ts';
import { ArenaApiError, jsonResponse } from './http.ts';
import { normalizeCode } from './handlersRoomLookup.ts';
import { fetchPlayerById } from './matchHelpers.ts';
import { parseValidatedTerrain } from './terrains.ts';
import { STAKE_TIERS, type ArenaStakeTierId, type RoomRow } from './types.ts';

export { handleGetRoom, handlePreviewRoom, handleSetReady } from './handlersRoomLookup.ts';

const VALID_TIERS = new Set(['friendly', 'discovery', 'classic', 'elite']);
const VALID_TURNS = new Set([10, 15, 20]);
const VALID_TARGETS = new Set([0, 3, 5, 10]);

function parseRoomOptions(body: Record<string, unknown>) {
  const stakeTier = (
    typeof body.stakeTier === 'string' && VALID_TIERS.has(body.stakeTier)
      ? body.stakeTier
      : 'classic'
  ) as ArenaStakeTierId;
  const terrain = parseValidatedTerrain(body, stakeTier);
  const turnSeconds =
    typeof body.turnSeconds === 'number' && VALID_TURNS.has(body.turnSeconds)
      ? body.turnSeconds
      : 15;
  const targetScore =
    typeof body.targetScore === 'number' && VALID_TARGETS.has(body.targetScore)
      ? body.targetScore
      : 0;
  return { stakeTier, terrain, turnSeconds, targetScore };
}

async function createRoomAttempt(
  playerId: string,
  opts: ReturnType<typeof parseRoomOptions>,
  supabase: SupabaseClient,
) {
  const tier = STAKE_TIERS[opts.stakeTier];
  const initialState = createArenaGameState(
    opts.terrain.gridSize,
    opts.turnSeconds,
    opts.targetScore,
    {
      gridRows: opts.terrain.gridRows,
      gridCols: opts.terrain.gridCols,
      squareSizes: opts.terrain.squareSizes,
    },
  );
  return supabase.rpc('arena_create_room_tx', {
    p_player_id: playerId,
    p_code: generateRoomCode(),
    p_stake_tier: opts.stakeTier,
    p_stake_amount: tier.stake,
    p_min_xp: tier.minXp,
    p_grid_size: opts.terrain.gridSize,
    p_turn_seconds: opts.turnSeconds,
    p_target_score: opts.targetScore,
    p_initial_state: initialState,
    p_terrain_id: opts.terrain.terrainId,
    p_grid_rows: opts.terrain.gridRows,
    p_grid_cols: opts.terrain.gridCols,
    p_square_sizes: opts.terrain.squareSizes ?? null,
    p_min_app_version: opts.terrain.minAppVersion,
  });
}

export async function handleCreateRoom(
  req: Request,
  body: Record<string, unknown>,
  supabase: SupabaseClient,
): Promise<Response> {
  const player = await requirePlayer(req, body, supabase);
  const opts = parseRoomOptions(body);
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const { data, error } = await createRoomAttempt(player.id, opts, supabase);
    if (!error && data) {
      return jsonResponse({
        room: data as RoomRow,
        player: await fetchPlayerById(player.id, supabase),
        serverNow: new Date().toISOString(),
      });
    }
    if (!error?.message.includes('duplicate key')) {
      throw new ArenaApiError(error?.message ?? 'CREATE_FAILED', 400);
    }
  }
  throw new ArenaApiError('CODE_COLLISION', 500);
}

export async function handleCancelRoom(
  req: Request,
  body: Record<string, unknown>,
  supabase: SupabaseClient,
): Promise<Response> {
  const player = await requirePlayer(req, body, supabase);
  const roomId = typeof body.roomId === 'string' ? body.roomId : '';
  if (!roomId) throw new ArenaApiError('MISSING_ROOM_ID', 400);

  const { data, error } = await supabase.rpc('arena_cancel_room_tx', {
    p_room_id: roomId,
    p_player_id: player.id,
  });
  if (error || !data) throw new ArenaApiError(error?.message ?? 'CANCEL_FAILED', 400);
  return jsonResponse({
    room: data as RoomRow,
    player: await fetchPlayerById(player.id, supabase),
    serverNow: new Date().toISOString(),
  });
}

export async function handleJoinRoom(
  req: Request,
  body: Record<string, unknown>,
  supabase: SupabaseClient,
): Promise<Response> {
  const player = await requirePlayer(req, body, supabase);
  const code = normalizeCode(body.code);
  const { data: roomInfo } = await supabase
    .from('arena_rooms')
    .select('stake_tier')
    .eq('code', code)
    .maybeSingle();
  if (!roomInfo) throw new ArenaApiError('ROOM_NOT_FOUND', 404);
  const tier = STAKE_TIERS[(roomInfo as { stake_tier: ArenaStakeTierId }).stake_tier];

  const { data, error } = await supabase.rpc('arena_join_room_tx', {
    p_code: code,
    p_guest_id: player.id,
    p_min_xp: tier.minXp,
  });
  if (error || !data) throw new ArenaApiError(error?.message ?? 'JOIN_FAILED', 400);
  return jsonResponse({
    room: data as RoomRow,
    player: await fetchPlayerById(player.id, supabase),
    serverNow: new Date().toISOString(),
  });
}
