import { z } from 'zod';
import { squareSizesSchema } from '../config/index.js';
import { onlineTerrainIdSchema } from './terrains.js';

export const ARENA_STAKE_TIER_IDS = ['friendly', 'discovery', 'classic', 'elite'] as const;
export const ARENA_STAKED_TIER_IDS = ['discovery', 'classic', 'elite'] as const;
export type ArenaStakeTierId = (typeof ARENA_STAKE_TIER_IDS)[number];
export type ArenaStakedTierId = (typeof ARENA_STAKED_TIER_IDS)[number];

export interface ArenaStakeTier {
  readonly id: ArenaStakeTierId;
  readonly stake: number;
  readonly pot: number;
  readonly winXpFactor: number;
  readonly lossXpFactor: number;
  readonly drawXpFactor: number;
  readonly minXp: number;
}

// TODO(spec): Friendly private duel (stake 0) XP factors are not specified in section 11.3; using 10/5/5.
export const ARENA_STAKE_TIERS: Readonly<Record<ArenaStakeTierId, ArenaStakeTier>> = Object.freeze({
  friendly: Object.freeze({
    id: 'friendly',
    stake: 0,
    pot: 0,
    winXpFactor: 10,
    lossXpFactor: 5,
    drawXpFactor: 5,
    minXp: 0,
  }),
  discovery: Object.freeze({
    id: 'discovery',
    stake: 25,
    pot: 50,
    winXpFactor: 50,
    lossXpFactor: 10,
    drawXpFactor: 25,
    minXp: 0,
  }),
  classic: Object.freeze({
    id: 'classic',
    stake: 200,
    pot: 400,
    winXpFactor: 50,
    lossXpFactor: 10,
    drawXpFactor: 25,
    minXp: 0,
  }),
  elite: Object.freeze({
    id: 'elite',
    stake: 1000,
    pot: 2000,
    winXpFactor: 75,
    lossXpFactor: 15,
    drawXpFactor: 25,
    minXp: 1000,
  }),
});

export const ARENA_WELCOME_CHEST_COINS = 400;
export const ARENA_ONLINE_UNLOCK_XP = 2530;
export const ARENA_FRIENDLY_DAILY_XP_CAP_MATCHES = 5;
export const ARENA_CODE_LENGTH = 4;
export const ARENA_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

// TODO(spec): Annexe A mentions 10-15s turn timer; private room allows 10, 15, or 20s (default 15s).
export const ARENA_TURN_TIMER_OPTIONS = [10, 15, 20] as const;
export const ARENA_DEFAULT_TURN_SECONDS = 15;

// TODO(spec): Staked & private duel grids allow 5, 6, 8, and 9 (default 6).
export const ARENA_GRID_SIZE_OPTIONS = [5, 6, 8, 9] as const;
export const ARENA_DEFAULT_GRID_SIZE = 6;
export type ArenaGridSize = (typeof ARENA_GRID_SIZE_OPTIONS)[number];

export const ARENA_TARGET_SCORE_OPTIONS = [0, 3, 5, 10] as const;
export const ARENA_DEFAULT_TARGET_SCORE = 0;

export const ARENA_MAX_CONSECUTIVE_TIMEOUTS = 3;
export const ARENA_RECONNECT_GRACE_SECONDS = 20;
export const ARENA_CHAT_BUBBLE_MS = 2500;
export const ARENA_CHAT_COOLDOWN_MS = 3000;

export const ARENA_QUICK_CHAT_IDS = [
  'hello',
  'good_luck',
  'thanks',
  'well_played',
  'oops',
  'good_game',
  'bye',
  'play_again',
  'yes',
  'faster',
] as const;
export type ArenaQuickChatId = (typeof ARENA_QUICK_CHAT_IDS)[number];

export const ARENA_END_REASONS = [
  'gridFull',
  'noPotentialSquares',
  'targetScoreReached',
  'forfeitTimeout',
  'forfeitDisconnect',
  'abandon',
] as const;
export type ArenaEndReason = (typeof ARENA_END_REASONS)[number];

export const arenaStakeTierSchema = z.enum(ARENA_STAKE_TIER_IDS);
export const arenaQuickChatIdSchema = z.enum(ARENA_QUICK_CHAT_IDS);
export const arenaEndReasonSchema = z.enum(ARENA_END_REASONS);

export const arenaRoomConfigSchema = z.object({
  stakeTier: arenaStakeTierSchema.default('classic'),
  gridSize: z
    .union([z.literal(5), z.literal(6), z.literal(8), z.literal(9)])
    .default(ARENA_DEFAULT_GRID_SIZE),
  terrainId: onlineTerrainIdSchema.optional(),
  gridRows: z.number().int().min(4).max(10).optional(),
  gridCols: z.number().int().min(4).max(9).optional(),
  squareSizes: squareSizesSchema.optional(),
  turnSeconds: z
    .union([z.literal(10), z.literal(15), z.literal(20)])
    .default(ARENA_DEFAULT_TURN_SECONDS),
  targetScore: z
    .union([z.literal(0), z.literal(3), z.literal(5), z.literal(10)])
    .default(ARENA_DEFAULT_TARGET_SCORE),
});

export type ArenaRoomConfig = z.infer<typeof arenaRoomConfigSchema>;
