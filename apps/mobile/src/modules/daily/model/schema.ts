import { z } from 'zod';
import { STREAK_FREEZE_MAX } from '../config/dailyConfig.js';

export const dailyDayRecordSchema = z.object({
  puzzleId: z.string().min(1),
  stars: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  moves: z.number().int().positive(),
  attemptsToWin: z.number().int().positive(),
  totalTimeMs: z.number().int().nonnegative().optional(),
  hintUsed: z.boolean().optional(),
  completedAtMs: z.number().nonnegative(),
});

export type DailyDayRecord = z.infer<typeof dailyDayRecordSchema>;

export const dailyStorageDataSchema = z.object({
  currentStreak: z.number().int().nonnegative().default(0),
  bestStreak: z.number().int().nonnegative().default(0),
  lastCompletedDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .default(null),
  freezes: z.number().int().min(0).max(STREAK_FREEZE_MAX).default(0),
  lastFreezeDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .default(null),
  claimedMilestones: z.array(z.number().int().positive()).default([]),
  seenFamilies: z.array(z.string()).default([]),
  hasSeenCoachIntro: z.boolean().default(false),
  activeAttemptDate: z.string().nullable().default(null),
  activeAttemptCount: z.number().int().nonnegative().default(0),
  activeAttemptElapsedMs: z.number().int().nonnegative().default(0),
  history: z.record(z.string(), dailyDayRecordSchema).default({}),
});

export type DailyStorageData = z.infer<typeof dailyStorageDataSchema>;

export const DEFAULT_DAILY_STORAGE_DATA: DailyStorageData = {
  currentStreak: 0,
  bestStreak: 0,
  lastCompletedDate: null,
  freezes: 0,
  lastFreezeDate: null,
  claimedMilestones: [],
  seenFamilies: [],
  hasSeenCoachIntro: false,
  activeAttemptDate: null,
  activeAttemptCount: 0,
  activeAttemptElapsedMs: 0,
  history: {},
};
