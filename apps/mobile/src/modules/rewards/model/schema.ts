import { z } from 'zod';
import { CHEST_SOURCES, QUEST_IDS } from '../config/index.js';

export const timedChestKindSchema = z.enum(['bois', 'argent', 'or']);
export const chestKindSchema = z.enum(['bois', 'argent', 'or', 'etoile']);
export const chestSourceSchema = z.enum(CHEST_SOURCES);
export const bonusIdSchema = z.enum(['hint', 'undo', 'hourglass', 'lock', 'replay']);
export const questIdSchema = z.enum(QUEST_IDS);

export const chestItemSchema = z.object({
  id: z.string(),
  kind: timedChestKindSchema,
  source: chestSourceSchema,
  sourceId: z.string(),
  earnedAt: z.number().finite(),
  startedAt: z.number().finite().nullable(),
  durationMs: z.number().int().positive(),
  readyAt: z.number().finite().nullable(),
});

export const chestRewardContentSchema = z.object({
  coins: z.number().int().nonnegative(),
  bonuses: z.record(bonusIdSchema, z.number().int().positive()).default({}),
  lives: z.number().int().nonnegative(),
  frameId: z.string().nullable(),
  frameFallbackCoins: z.number().int().nonnegative().default(0),
});

export const openedChestResultSchema = z.object({
  chestId: z.string(),
  kind: timedChestKindSchema,
  openedAt: z.number().finite(),
  contents: chestRewardContentSchema,
});

export const chestsStateSchema = z.object({
  slots: z.array(chestItemSchema).max(3).default([]),
  reserve: chestItemSchema.nullable().default(null),
  earnedSourceIds: z.array(z.string()).default([]),
  openedChestIds: z.array(z.string()).default([]),
  announcedReadyChestIds: z.array(z.string()).default([]),
  recentOpenedResults: z.array(openedChestResultSchema).default([]),
});

export const dailyGiftStateSchema = z.object({
  nextDayIndex: z.number().int().min(1).max(7).default(1),
  lastClaimDayKey: z.string().nullable().default(null),
  lastClaimedDayIndex: z.number().int().min(1).max(7).nullable().default(null),
  lastClaimedDoubled: z.boolean().default(false),
});

export const questProgressSchema = z.object({
  id: questIdSchema,
  progress: z.number().int().nonnegative().default(0),
  target: z.number().int().positive(),
  coins: z.number().int().positive(),
  claimed: z.boolean().default(false),
});

export const questsStateSchema = z.object({
  dayKey: z.string().nullable().default(null),
  items: z.array(questProgressSchema).max(3).default([]),
  processedEventIds: z.array(z.string()).default([]),
  dailyChestClaimed: z.boolean().default(false),
});

export const rewardsDataSchema = z.object({
  chests: chestsStateSchema,
  dailyGift: dailyGiftStateSchema,
  quests: questsStateSchema,
  lastSeenDayKey: z.string().nullable().default(null),
});

export const DEFAULT_CHESTS_STATE = {
  slots: [],
  reserve: null,
  earnedSourceIds: [],
  openedChestIds: [],
  announcedReadyChestIds: [],
  recentOpenedResults: [],
};

export const DEFAULT_DAILY_GIFT_STATE = {
  nextDayIndex: 1,
  lastClaimDayKey: null,
  lastClaimedDayIndex: null,
  lastClaimedDoubled: false,
};

export const DEFAULT_QUESTS_STATE = {
  dayKey: null,
  items: [],
  processedEventIds: [],
  dailyChestClaimed: false,
};

export const DEFAULT_REWARDS_DATA = {
  chests: DEFAULT_CHESTS_STATE,
  dailyGift: DEFAULT_DAILY_GIFT_STATE,
  quests: DEFAULT_QUESTS_STATE,
  lastSeenDayKey: null,
};
