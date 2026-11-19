import type { BonusId } from '@fourandsquare/game-core';
import rawRewardsConfig from '../data/rewardsConfig.json';

export interface RewardsConfig {
  readonly victoryCoins: Record<'1' | '2' | '3', number>;
  readonly pacingMultipliers: Record<string, number>;
  readonly replayRatio: number;
  readonly chapterChest: {
    readonly requiredStars: number;
    readonly maxChapterStars: number;
    readonly coins: number;
    readonly chapterBonuses: Record<string, BonusId>;
  };
}

export const REWARDS_CONFIG: RewardsConfig = rawRewardsConfig as unknown as RewardsConfig;
