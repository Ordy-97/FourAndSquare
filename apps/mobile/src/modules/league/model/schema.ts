import { z } from 'zod';
import type { MigrationStep } from '../../../shared/storage/index.js';

export const leagueDivisionSchema = z.enum([
  'point',
  'segment',
  'coin',
  'carre',
  'grille',
  'maitre',
]);
export const leagueActionTypeSchema = z.enum([
  'adventure_win',
  'daily_win',
  'friendly_win',
  'friendly_loss',
  'arena_win',
  'arena_loss',
  'salon_ai_win',
  'expedition_stage',
  'carnet_tier',
]);
export const leagueOutcomeSchema = z.enum(['promoted', 'stayed', 'relegated']);

export const leagueQueueItemSchema = z.object({
  clientEventId: z.string().min(4),
  actionType: leagueActionTypeSchema,
  weekKey: z.string().min(1),
  roomId: z.string().uuid().nullable().default(null),
  createdAtMs: z.number().int().nonnegative(),
});

export const leagueMemberEntrySchema = z.object({
  playerId: z.string().min(1),
  pseudo: z.string().nullable().default(null),
  avatarSeed: z.string().nullable().default(null),
  equippedCosmetics: z.record(z.string(), z.unknown()).default({}),
  points: z.number().int().nonnegative(),
  rank: z.number().int().positive(),
});

export const leaguePendingResultSchema = z.object({
  memberId: z.string().min(1),
  weekKey: z.string().min(1),
  division: leagueDivisionSchema,
  nextDivision: leagueDivisionSchema,
  finalRank: z.number().int().positive(),
  outcome: leagueOutcomeSchema,
  rewardCoins: z.number().int().nonnegative().default(0),
  rewardCosmeticIds: z.array(z.string().min(1)).default([]),
});

export const leagueDashboardSchema = z.object({
  division: leagueDivisionSchema,
  unlockedDivisions: z.array(leagueDivisionSchema).default([]),
  hasPlayedWeek: z.boolean().default(false),
  serverNow: z.string().min(1),
  week: z.object({
    weekKey: z.string().min(1),
    startsAt: z.string().min(1),
    endsAt: z.string().min(1),
  }),
  group: z
    .object({
      id: z.string().min(1),
      groupNumber: z.number().int().positive(),
      division: leagueDivisionSchema,
      memberCount: z.number().int().nonnegative(),
      members: z.array(leagueMemberEntrySchema).default([]),
    })
    .nullable(),
  friendsLeaderboard: z.array(leagueMemberEntrySchema).default([]),
  pendingResult: leaguePendingResultSchema.nullable().default(null),
});

export const leagueLocalDataSchema = z.object({
  hasPlayedWeek: z.boolean().default(false),
  division: leagueDivisionSchema.default('point'),
  lastJoinedWeekKey: z.string().nullable().default(null),
  claimedRewardWeekKeys: z.array(z.string().min(1)).default([]),
  queue: z.array(leagueQueueItemSchema).default([]),
  cachedDashboard: leagueDashboardSchema.nullable().default(null),
});

export type LeagueQueueItem = z.infer<typeof leagueQueueItemSchema>;
export type LeagueMemberEntry = z.infer<typeof leagueMemberEntrySchema>;
export type LeaguePendingResult = z.infer<typeof leaguePendingResultSchema>;
export type LeagueDashboard = z.infer<typeof leagueDashboardSchema>;
export type LeagueLocalData = z.infer<typeof leagueLocalDataSchema>;

export const DEFAULT_LEAGUE_LOCAL_DATA: LeagueLocalData = {
  hasPlayedWeek: false,
  division: 'point',
  lastJoinedWeekKey: null,
  claimedRewardWeekKeys: [],
  queue: [],
  cachedDashboard: null,
};

export const leagueMigrations: readonly MigrationStep[] = [];
