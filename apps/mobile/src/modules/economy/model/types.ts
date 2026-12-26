import type { BonusId } from '@fourandsquare/game-core';
import type { AdRewardsClaimed, BonusInventory, EconomyData, LevelRecord } from './schema.js';
import type { CreditRewardInput, CreditRewardResult } from '../services/creditRewardService.js';

export interface EconomyState {
  readonly xp: number;
  readonly coins: number;
  readonly lives: number;
  readonly totalStars: number;
  readonly lastLifeLostTimestamp: number | null;
  readonly completedLevels: Record<string, LevelRecord>;
  readonly winStreak: number;
  readonly arenaUnlockSeen: boolean;
  readonly isArenaUnlocked: boolean;
  readonly isShopUnlocked: boolean;
  readonly requiredArenaXp: number;
  readonly isLoaded: boolean;
  readonly bonusInventory: BonusInventory;
  readonly giftedLevelsCredited: readonly string[];
  readonly claimedAttemptIds: readonly string[];
  readonly claimedChests: readonly number[];
  readonly shopUnlocked: boolean;
  readonly adRewardsClaimed: AdRewardsClaimed;
  readonly displayOverrides?: { readonly coins?: number; readonly stars?: number } | null;
  setDisplayOverrides(overrides: { readonly coins?: number; readonly stars?: number } | null): void;
  load(): Promise<void>;
  syncLives(nowMs?: number): void;
  recordVictory(levelNumber: number, starsEarned: number, nowMs?: number): Promise<void>;
  recordDefeat(gameMode: string, nowMs?: number): Promise<void>;
  markArenaUnlockSeen(): Promise<void>;
  markShopUnlocked(): Promise<void>;
  setXp(xp: number): Promise<void>;
  toggleDevXp(): Promise<void>;
  applyEconomyData(data: EconomyData): Promise<void>;
  syncArenaWallet(coins: number, xp: number): Promise<void>;
  grantBonus(bonusId: BonusId, count: number): Promise<void>;
  consumeBonus(bonusId: BonusId, count?: number): Promise<boolean>;
  purchaseItem(item: {
    cost: number;
    bonusId?: BonusId;
    count?: number;
    livesGain?: number;
    refillLives?: boolean;
  }): Promise<boolean>;
  creditGifted(levelId: string, gifted: Partial<Record<BonusId, number>>): Promise<boolean>;
  claimChest(chapterNumber: number, chapterStars: number): Promise<boolean>;
  claimAttempt(input: {
    readonly attemptId: string;
    readonly level: { readonly pacing?: string };
    readonly stars: number;
    readonly isFirstClear: boolean;
  }): Promise<{ rewardCoins: number; alreadyClaimed: boolean }>;
  creditDailyReward(coins: number, bonusId?: BonusId, bonusCount?: number): Promise<void>;
  creditReward(reward: CreditRewardInput): Promise<CreditRewardResult>;
  grantAdLife(nowMs?: number): Promise<{ readonly granted: boolean; readonly livesAdded: number }>;
  refundDefeatLife(
    resultId: string,
    nowMs?: number,
  ): Promise<{
    readonly refunded: boolean;
    readonly alreadyClaimed: boolean;
    readonly livesAdded: number;
  }>;
  doubleVictoryCoins(
    resultId: string,
    victory: {
      readonly level: { readonly pacing?: string };
      readonly stars: number;
      readonly isFirstClear: boolean;
      readonly coinsEarned?: number;
    },
  ): Promise<{ readonly coinsAdded: number; readonly alreadyClaimed: boolean }>;
  doubleChestCoins(
    chapterNumber: number,
  ): Promise<{ readonly coinsAdded: number; readonly alreadyClaimed: boolean }>;
  reset(): Promise<void>;
}

export interface LivesDisplayInfo {
  readonly lives: number;
  readonly maxLives: number;
  readonly formattedCountdown: string | null;
  readonly remainingCooldownMs: number | null;
  readonly remainingFullRechargeMs: number | null;
  readonly formattedFullRecharge: string | null;
}

export type { AdRewardsClaimed, BonusInventory, EconomyData, LevelRecord };
