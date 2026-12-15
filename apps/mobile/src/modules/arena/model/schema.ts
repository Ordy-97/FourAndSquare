import { z } from 'zod';
import {
  ARENA_END_REASONS,
  ARENA_STAKE_TIER_IDS,
  ONLINE_TERRAIN_IDS,
} from '@fourandsquare/game-core';
import { arenaSettlementSchema, playerIdSchema } from './schemaBase.js';
export {
  ARENA_STORAGE_KEY,
  ARENA_STORAGE_VERSION,
  DEFAULT_ARENA_LOCAL_SESSION,
  arenaChatRowSchema,
  arenaLocalSessionSchema,
  arenaSettlementSchema,
} from './schemaBase.js';

const cellStateSchema = z.enum(['empty', 'player1', 'player2', 'inactive', 'neutral']);
const pointSchema = z.object({ row: z.number().int(), col: z.number().int() });

const squareSchema = z.object({
  key: z.string(),
  topLeft: pointSchema,
  size: z.number().int().positive(),
  corners: z.tuple([pointSchema, pointSchema, pointSchema, pointSchema]),
  completedBy: playerIdSchema,
  isTilted: z.boolean().optional().default(false),
  counted: z.boolean().optional(),
});

const arenaGridSizeSchema = z.union([z.literal(5), z.literal(6), z.literal(8), z.literal(9)]);
const arenaSquareSizesSchema = z.object({
  min: z.number().int().min(1).max(8).optional(),
  max: z.number().int().min(1).max(8).optional(),
});

export const arenaPlayerRowSchema = z.object({
  id: z.string(),
  auth_user_id: z.string().nullable().default(null),
  pseudo: z.string(),
  avatar_seed: z.string(),
  coins: z.number().int().nonnegative(),
  xp: z.number().int().nonnegative(),
  rank_points: z.number().int().nonnegative().default(0),
  welcome_chest_claimed: z.boolean().default(false),
  is_arena_unlocked: z.boolean().optional().default(false),
});

export const arenaRoomStatusSchema = z.enum([
  'waiting',
  'ready',
  'playing',
  'finished',
  'cancelled',
]);

const terrainFieldsSchema = {
  grid_size: arenaGridSizeSchema,
  terrain_id: z.enum(ONLINE_TERRAIN_IDS).nullable().optional(),
  grid_rows: z.number().int().min(4).max(10).nullable().optional(),
  grid_cols: z.number().int().min(4).max(9).nullable().optional(),
  square_sizes: arenaSquareSizesSchema.nullable().optional(),
  min_app_version: z.string().nullable().optional(),
};

export const arenaRoomPreviewRowSchema = z.object({
  code: z.string(),
  status: arenaRoomStatusSchema,
  stake_tier: z.enum(ARENA_STAKE_TIER_IDS),
  stake_amount: z.number().int().nonnegative(),
  pot_amount: z.number().int().nonnegative(),
  ...terrainFieldsSchema,
  turn_seconds: z.union([z.literal(10), z.literal(15), z.literal(20)]),
  target_score: z.union([z.literal(0), z.literal(3), z.literal(5), z.literal(10)]),
  host_pseudo: z.string(),
  host_avatar: z.string(),
});

export const arenaSerializedStateSchema = z.object({
  gridSize: arenaGridSizeSchema,
  gridRows: z.number().int().min(4).max(10).optional(),
  gridCols: z.number().int().min(4).max(9).optional(),
  squareSizes: arenaSquareSizesSchema.optional(),
  turnSeconds: z.union([z.literal(10), z.literal(15), z.literal(20)]),
  targetScore: z.union([z.literal(0), z.literal(3), z.literal(5), z.literal(10)]),
  cells: z.array(z.array(cellStateSchema)),
  activePlayer: playerIdSchema,
  movesCount: z.number().int().nonnegative(),
  scores: z.object({ player1: z.number().int(), player2: z.number().int() }),
  completedSquares: z.array(squareSchema),
  isGameOver: z.boolean(),
  endReason: z.enum(ARENA_END_REASONS).nullable(),
  winner: z.enum(['player1', 'player2', 'draw']).nullable(),
});

export const arenaRoomRowSchema = z.object({
  id: z.string(),
  code: z.string(),
  status: arenaRoomStatusSchema,
  stake_tier: z.enum(ARENA_STAKE_TIER_IDS),
  stake_amount: z.number().int().nonnegative(),
  pot_amount: z.number().int().nonnegative(),
  ...terrainFieldsSchema,
  turn_seconds: z.union([z.literal(10), z.literal(15), z.literal(20)]),
  target_score: z.union([z.literal(0), z.literal(3), z.literal(5), z.literal(10)]),
  host_id: z.string(),
  guest_id: z.string().nullable(),
  host_pseudo: z.string(),
  host_avatar: z.string(),
  guest_pseudo: z.string().nullable(),
  guest_avatar: z.string().nullable(),
  ready_host: z.boolean().default(false),
  ready_guest: z.boolean().default(false),
  state_version: z.number().int().nonnegative(),
  game_state: arenaSerializedStateSchema,
  active_player: playerIdSchema,
  moves_count: z.number().int().nonnegative(),
  turn_deadline_at: z.string().nullable(),
  consecutive_timeouts: z.object({ player1: z.number().int(), player2: z.number().int() }),
  disconnected_player: playerIdSchema.nullable().default(null),
  disconnect_deadline_at: z.string().nullable().default(null),
  end_reason: z.enum(ARENA_END_REASONS).nullable().default(null),
  winner: z.enum(['player1', 'player2', 'draw']).nullable().default(null),
  settlement: arenaSettlementSchema.nullable().default(null),
  rematch_host_ready: z.boolean().default(false),
  rematch_guest_ready: z.boolean().default(false),
  rematch_room_code: z.string().nullable().default(null),
});
