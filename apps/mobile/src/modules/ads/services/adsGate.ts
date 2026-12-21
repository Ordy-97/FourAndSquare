import { ADS_CONFIG } from '../config/adsConfig.js';
import {
  DEFAULT_ADS_DAILY_COUNTS,
  type AdsGateDecision,
  type AdsGateRejectionReason,
  type AdsProgressSnapshot,
  type AdsState,
  type InterstitialContext,
  type RewardedAdKind,
} from '../model/index.js';

const UNLOCK_LEVEL_KEYS = [
  String(ADS_CONFIG.unlockAfterLevelNumber),
  ADS_CONFIG.unlockAfterLevelId,
  `${ADS_CONFIG.unlockAfterChapterId}/${ADS_CONFIG.unlockAfterLevelId}`,
] as const;

export interface RewardedGateOptions {
  readonly isAvailable?: boolean;
  readonly isUnlocked?: boolean;
}

function reject(reason: AdsGateRejectionReason): AdsGateDecision {
  return { ok: false, reason };
}

export function toLocalDayKey(nowMs: number): string {
  const date = new Date(nowMs);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function normalizeAdsStateForDay(state: AdsState, nowMs: number): AdsState {
  const todayKey = toLocalDayKey(nowMs);
  if (state.dayKey === todayKey) return state;
  return {
    ...state,
    dayKey: todayKey,
    dailyCounts: { ...DEFAULT_ADS_DAILY_COUNTS },
  };
}

export function isAdsUnlocked(progress: AdsProgressSnapshot): boolean {
  return UNLOCK_LEVEL_KEYS.some((key) => {
    const record = progress.completedLevels[key];
    return Boolean(record && record.stars > 0);
  });
}

export function canOfferRewarded(
  kind: RewardedAdKind,
  state: AdsState,
  now: number,
  options?: RewardedGateOptions,
): AdsGateDecision {
  if (options?.isAvailable === false) return reject('notAvailable');
  const unlocked = options?.isUnlocked ?? state.unlockedAt !== null;
  if (!unlocked) return reject('locked');

  const dayState = normalizeAdsStateForDay(state, now);
  const { rewardedLives, rewardedDoubleCoins, rewardedTotal } = dayState.dailyCounts;
  if (rewardedTotal >= ADS_CONFIG.rewarded.totalPerDay) return reject('dailyCap');

  const kindCap =
    kind === 'lives' ? ADS_CONFIG.rewarded.livesPerDay : ADS_CONFIG.rewarded.doubleCoinsPerDay;
  const kindCount = kind === 'lives' ? rewardedLives : rewardedDoubleCoins;
  return kindCount >= kindCap ? reject('dailyCap') : { ok: true };
}

function checkInterstitialContext(context: InterstitialContext): AdsGateRejectionReason | null {
  if (!context.isAvailable) return 'notAvailable';
  if (!context.isUnlocked) return 'locked';
  if (!context.isAdventure) return 'notAdventure';
  if (context.otherPromptShown) return 'otherPromptShown';
  if (context.isFirstLevelOfSession) return 'firstLevelOfSession';
  return null;
}

function checkInterstitialEligibility(
  dayState: AdsState,
  now: number,
): AdsGateRejectionReason | null {
  const { interstitial } = ADS_CONFIG;
  if (dayState.dailyCounts.interstitials >= interstitial.maxPerDay) return 'dailyCap';
  if (
    dayState.lastRewardedAt !== null &&
    now - dayState.lastRewardedAt < interstitial.graceAfterRewardedMs
  ) {
    return 'afterRewarded';
  }
  if (
    dayState.lastInterstitialAt !== null &&
    now - dayState.lastInterstitialAt < interstitial.minIntervalMs
  ) {
    return 'tooSoon';
  }
  const hasShownBefore = dayState.lastInterstitialAt !== null;
  const played = hasShownBefore
    ? dayState.levelsSinceLastInterstitial
    : dayState.levelsPlayedSinceUnlock;
  const needed = hasShownBefore
    ? interstitial.everyLevelsPlayed
    : interstitial.firstAfterLevelsPlayed;
  return played >= needed ? null : 'notEnoughLevels';
}

export function canShowInterstitial(
  context: InterstitialContext,
  state: AdsState,
  now: number,
): AdsGateDecision {
  const contextReason = checkInterstitialContext(context);
  if (contextReason) return reject(contextReason);
  const dayState = normalizeAdsStateForDay(state, now);
  const eligibilityReason = checkInterstitialEligibility(dayState, now);
  return eligibilityReason ? reject(eligibilityReason) : { ok: true };
}

export {
  syncUnlockState,
  recordAdventureLevelPlayed,
  recordRewardedShown,
  recordInterstitialShown,
} from './adsStateTransitions.js';
