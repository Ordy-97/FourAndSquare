import type { BonusId } from '@fourandsquare/game-core';
import { z } from 'zod';
import { INITIAL_LIVES, MAX_LIVES } from '../config/index.js';

export const starSlotsRecordSchema = z.object({
  win: z.boolean(),
  motif: z.boolean(),
  challenge: z.boolean(),
});

export type StarSlotsRecord = z.infer<typeof starSlotsRecordSchema>;

export const levelRecordSchema = z.object({
  stars: z.number().int().min(0).max(3),
  slots: starSlotsRecordSchema.optional(),
});

export const bonusInventorySchema = z.object({
  hint: z.number().int().nonnegative().default(0),
  undo: z.number().int().nonnegative().default(0),
  hourglass: z.number().int().nonnegative().default(0),
  lock: z.number().int().nonnegative().default(0),
  replay: z.number().int().nonnegative().default(0),
});

export type BonusInventory = Record<BonusId, number>;

export const defaultBonusInventory: BonusInventory = {
  hint: 0,
  undo: 0,
  hourglass: 0,
  lock: 0,
  replay: 0,
};

export const adRewardsClaimedSchema = z.object({
  defeatLifeRefundIds: z.array(z.string()).default([]),
  doubledVictoryIds: z.array(z.string()).default([]),
  doubledChestChapters: z.array(z.number().int()).default([]),
});

export type AdRewardsClaimed = z.infer<typeof adRewardsClaimedSchema>;

export const defaultAdRewardsClaimed: AdRewardsClaimed = {
  defeatLifeRefundIds: [],
  doubledVictoryIds: [],
  doubledChestChapters: [],
};

export const economyDataSchema = z.object({
  xp: z.number().int().nonnegative(),
  coins: z.number().int().nonnegative(),
  lives: z.number().int().min(0).max(MAX_LIVES),
  lastLifeLostTimestamp: z.number().nullable(),
  completedLevels: z.record(z.string(), levelRecordSchema),
  winStreak: z.number().int().nonnegative().optional().default(0),
  arenaUnlockSeen: z.boolean().optional().default(false),
  bonusInventory: bonusInventorySchema.default(defaultBonusInventory),
  giftedLevelsCredited: z.array(z.string()).default([]),
  claimedAttemptIds: z.array(z.string()).default([]),
  claimedChests: z.array(z.number().int()).default([]),
  shopUnlocked: z.boolean().default(false),
  adRewardsClaimed: adRewardsClaimedSchema.default(defaultAdRewardsClaimed),
});

export type LevelRecord = z.infer<typeof levelRecordSchema>;
export type EconomyData = z.infer<typeof economyDataSchema>;

export const defaultEconomyData: EconomyData = {
  xp: 0,
  coins: 0,
  lives: INITIAL_LIVES,
  lastLifeLostTimestamp: null,
  completedLevels: {},
  winStreak: 0,
  arenaUnlockSeen: false,
  bonusInventory: { ...defaultBonusInventory },
  giftedLevelsCredited: [],
  claimedAttemptIds: [],
  claimedChests: [],
  shopUnlocked: false,
  adRewardsClaimed: {
    defeatLifeRefundIds: [],
    doubledVictoryIds: [],
    doubledChestChapters: [],
  },
};
