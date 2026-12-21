import { z } from 'zod';
import type { AdsDailyCounts, AdsState } from './types.js';

export const adsDailyCountsSchema = z.object({
  rewardedLives: z.number().int().nonnegative(),
  rewardedDoubleCoins: z.number().int().nonnegative(),
  rewardedTotal: z.number().int().nonnegative(),
  interstitials: z.number().int().nonnegative(),
});

export const adsStateSchema = z.object({
  dayKey: z.string(),
  dailyCounts: adsDailyCountsSchema,
  lastInterstitialAt: z.number().nullable(),
  lastRewardedAt: z.number().nullable(),
  levelsPlayedSinceUnlock: z.number().int().nonnegative(),
  levelsSinceLastInterstitial: z.number().int().nonnegative(),
  unlockedAt: z.number().nullable(),
});

export const DEFAULT_ADS_DAILY_COUNTS: AdsDailyCounts = Object.freeze({
  rewardedLives: 0,
  rewardedDoubleCoins: 0,
  rewardedTotal: 0,
  interstitials: 0,
});

export function createDefaultAdsState(dayKey = ''): AdsState {
  return {
    dayKey,
    dailyCounts: { ...DEFAULT_ADS_DAILY_COUNTS },
    lastInterstitialAt: null,
    lastRewardedAt: null,
    levelsPlayedSinceUnlock: 0,
    levelsSinceLastInterstitial: 0,
    unlockedAt: null,
  };
}
