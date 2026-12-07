import { z } from 'zod';
import {
  ARENA_END_REASONS,
  ARENA_QUICK_CHAT_IDS,
  ARENA_STAKE_TIER_IDS,
} from '@fourandsquare/game-core';
import type { ArenaLocalSession } from './types.js';

export const ARENA_STORAGE_KEY = 'fourandsquare_arena_v1';
export const ARENA_STORAGE_VERSION = 1;

export const arenaLocalSessionSchema = z.object({
  sessionToken: z.string().nullable().default(null),
  playerId: z.string().nullable().default(null),
  pseudo: z.string().default(''),
  avatarSeed: z.string().default('astra'),
  activeRoomCode: z.string().nullable().default(null),
  mutedOpponent: z.boolean().default(false),
});

export const DEFAULT_ARENA_LOCAL_SESSION: ArenaLocalSession = {
  sessionToken: null,
  playerId: null,
  pseudo: '',
  avatarSeed: 'astra',
  activeRoomCode: null,
  mutedOpponent: false,
};

const playerIdSchema = z.enum(['player1', 'player2']);
const cellStateSchema = z.enum(['empty', 'player1', 'player2', 'inactive', 'neutral']);
const pointSchema = z.object({ row: z.number().int(), col: z.number().int() });

const squareSchema = z.object({
  key: z.string(),
  topLeft: pointSchema,
  size: z.number().int().positive(),
  corners: z.tuple([pointSchema, pointSchema, pointSchema, pointSchema]),
  completedBy: playerIdSchema,
  isTilted: z.boolean().optional().default(false),
});

const playerSettlementSchema = z.object({
  coinsPayout: z.number().int().nonnegative(),
  coinsNet: z.number().int(),
  xpGain: z.number().int().nonnegative(),
});

export const arenaSettlementSchema = z.object({
  tierId: z.enum(ARENA_STAKE_TIER_IDS),
  stakeAmount: z.number().int().nonnegative(),
  potAmount: z.number().int().nonnegative(),
  winner: z.enum(['player1', 'player2', 'draw']),
  reason: z.enum(ARENA_END_REASONS),
  player1: playerSettlementSchema,
  player2: playerSettlementSchema,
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

export const arenaRoomPreviewRowSchema = z.object({
  code: z.string(),
  status: arenaRoomStatusSchema,
  stake_tier: z.enum(ARENA_STAKE_TIER_IDS),
  stake_amount: z.number().int().nonnegative(),
  pot_amount: z.number().int().nonnegative(),
  grid_size: z.union([z.literal(5), z.literal(6), z.literal(8)]),
  turn_seconds: z.union([z.literal(10), z.literal(15), z.literal(20)]),
  target_score: z.union([z.literal(0), z.literal(3), z.literal(5), z.literal(10)]),
  host_pseudo: z.string(),
  host_avatar: z.string(),
});

export const arenaSerializedStateSchema = z.object({
  gridSize: z.union([z.literal(5), z.literal(6), z.literal(8)]),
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
  grid_size: z.union([z.literal(5), z.literal(6), z.literal(8)]),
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

export const arenaChatRowSchema = z.object({
  id: z.string(),
  room_id: z.string(),
  sender_id: z.string(),
  sender_role: playerIdSchema,
  message_id: z.enum(ARENA_QUICK_CHAT_IDS),
  created_at: z.string(),
});
