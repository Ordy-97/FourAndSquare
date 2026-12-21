import type { AdsProgressSnapshot, AdsState, RewardedAdKind } from '../model/index.js';
import { isAdsUnlocked, normalizeAdsStateForDay } from './adsGate.js';

export function syncUnlockState(
  state: AdsState,
  progress: AdsProgressSnapshot,
  nowMs: number,
): AdsState {
  const normalized = normalizeAdsStateForDay(state, nowMs);
  if (!isAdsUnlocked(progress) || normalized.unlockedAt !== null) return normalized;
  return { ...normalized, unlockedAt: nowMs };
}

export function recordAdventureLevelPlayed(
  state: AdsState,
  isUnlocked: boolean,
  nowMs: number,
): AdsState {
  const normalized = normalizeAdsStateForDay(state, nowMs);
  if (!isUnlocked) return normalized;
  return {
    ...normalized,
    unlockedAt: normalized.unlockedAt ?? nowMs,
    levelsPlayedSinceUnlock: normalized.levelsPlayedSinceUnlock + 1,
    levelsSinceLastInterstitial: normalized.levelsSinceLastInterstitial + 1,
  };
}

export function recordRewardedShown(
  kind: RewardedAdKind,
  state: AdsState,
  nowMs: number,
): AdsState {
  const normalized = normalizeAdsStateForDay(state, nowMs);
  const { dailyCounts } = normalized;
  return {
    ...normalized,
    lastRewardedAt: nowMs,
    dailyCounts: {
      ...dailyCounts,
      rewardedLives: dailyCounts.rewardedLives + (kind === 'lives' ? 1 : 0),
      rewardedDoubleCoins: dailyCounts.rewardedDoubleCoins + (kind === 'doubleCoins' ? 1 : 0),
      rewardedTotal: dailyCounts.rewardedTotal + 1,
    },
  };
}

export function recordInterstitialShown(state: AdsState, nowMs: number): AdsState {
  const normalized = normalizeAdsStateForDay(state, nowMs);
  return {
    ...normalized,
    lastInterstitialAt: nowMs,
    levelsSinceLastInterstitial: 0,
    dailyCounts: {
      ...normalized.dailyCounts,
      interstitials: normalized.dailyCounts.interstitials + 1,
    },
  };
}
