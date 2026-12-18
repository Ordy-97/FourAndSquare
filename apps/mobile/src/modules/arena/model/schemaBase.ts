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

export const playerIdSchema = z.enum(['player1', 'player2']);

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

export const arenaChatRowSchema = z.object({
  id: z.string(),
  room_id: z.string(),
  sender_id: z.string(),
  sender_role: playerIdSchema,
  message_id: z.enum(ARENA_QUICK_CHAT_IDS),
  created_at: z.string(),
});
