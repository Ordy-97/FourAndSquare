import type { BonusId } from '@fourandsquare/game-core';
import { create } from 'zustand';
import { defaultBonusInventory, type EconomyData, type EconomyState } from '../model/index.js';
import {
  executeClaimAttempt,
  executeClaimChest,
  executeConsumeBonus,
  executeCreditGifted,
  executeGrantBonus,
  executeMarkShopUnlocked,
  executePurchaseItem,
} from './bonusActions.js';
import { executeCreditDailyReward } from './dailyRewardAction.js';
import {
  buildDevToggleEconomy,
  INITIAL_LIVES,
  ONLINE_UNLOCK_XP,
  toEconomyData,
} from './economyActions.js';
import {
  executeApplyEconomy,
  executeDefeat,
  executeLoad,
  executeMarkArenaUnlockSeen,
  executeReset,
  executeSetXp,
  executeSync,
  executeSyncArenaWallet,
  executeVictory,
  type StoreContext,
} from './economyCoreActions.js';

function createActions(ctx: StoreContext) {
  return {
    load: () => executeLoad(ctx.set),
    syncLives: (now?: number) => executeSync(ctx, now),
    recordVictory: (lvl: number, stars: number, now?: number) =>
      executeVictory(ctx, lvl, stars, now),
    recordDefeat: (mode: string, now?: number) => executeDefeat(ctx, mode, now),
    markArenaUnlockSeen: () => executeMarkArenaUnlockSeen(ctx),
    markShopUnlocked: () => executeMarkShopUnlocked(ctx),
    setXp: (xp: number) => executeSetXp(ctx, xp),
    applyEconomyData: (data: EconomyData) => executeApplyEconomy(ctx, data),
    syncArenaWallet: (coins: number, xp: number) => executeSyncArenaWallet(ctx, coins, xp),
    toggleDevXp: async () => {
      const nextData = buildDevToggleEconomy(toEconomyData(ctx.get()));
      await executeApplyEconomy(ctx, nextData);
    },
    setDisplayOverrides: (overrides: { readonly coins?: number; readonly stars?: number } | null) =>
      ctx.set({ displayOverrides: overrides }),
    grantBonus: (bonusId: BonusId, count: number) => executeGrantBonus(ctx, bonusId, count),
    consumeBonus: (bonusId: BonusId, count = 1) => executeConsumeBonus(ctx, bonusId, count),
    purchaseItem: (item: {
      readonly cost: number;
      readonly bonusId?: BonusId;
      readonly count?: number;
    }) => executePurchaseItem(ctx, item),
    creditGifted: (levelId: string, gifted: Partial<Record<BonusId, number>>) =>
      executeCreditGifted(ctx, levelId, gifted),
    claimChest: (chapterNumber: number, chapterStars: number) =>
      executeClaimChest(ctx, chapterNumber, chapterStars),
    claimAttempt: (input: {
      readonly attemptId: string;
      readonly level: { readonly pacing?: string };
      readonly stars: number;
      readonly isFirstClear: boolean;
    }) => executeClaimAttempt(ctx, input),
    creditDailyReward: (coins: number, bonusId?: BonusId, bonusCount?: number) =>
      executeCreditDailyReward(ctx, coins, bonusId, bonusCount),
    reset: () => executeReset(ctx.set),
  };
}

export const useEconomyStore = create<EconomyState>((set, get) => {
  const ctx: StoreContext = { set, get };
  return {
    xp: 0,
    coins: 0,
    lives: INITIAL_LIVES,
    totalStars: 0,
    lastLifeLostTimestamp: null,
    completedLevels: {},
    winStreak: 0,
    arenaUnlockSeen: false,
    isArenaUnlocked: false,
    isShopUnlocked: false,
    requiredArenaXp: ONLINE_UNLOCK_XP,
    isLoaded: false,
    bonusInventory: { ...defaultBonusInventory },
    giftedLevelsCredited: [],
    claimedAttemptIds: [],
    claimedChests: [],
    shopUnlocked: false,
    displayOverrides: null,
    ...createActions(ctx),
  };
});
