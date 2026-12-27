import { describe, expect, it } from 'vitest';
import { ADS_CONFIG } from '../config/adsConfig.js';
import { createDefaultAdsState, type AdsState, type InterstitialContext } from '../model/index.js';
import {
  canOfferRewarded,
  canShowInterstitial,
  isAdsUnlocked,
  normalizeAdsStateForDay,
  recordAdventureLevelPlayed,
  recordInterstitialShown,
  recordRewardedShown,
  syncUnlockState,
  toLocalDayKey,
} from './adsGate.js';

const NOW = new Date(2026, 5, 10, 12, 0, 0).getTime();
const NEXT_DAY = new Date(2026, 5, 11, 0, 5, 0).getTime();
const CTX: InterstitialContext = {
  isAvailable: true,
  isUnlocked: true,
  isAdventure: true,
  isFirstLevelOfSession: false,
  otherPromptShown: false,
};

const makeState = (overrides: Partial<AdsState> = {}): AdsState => ({
  ...createDefaultAdsState(toLocalDayKey(NOW)),
  unlockedAt: NOW - 600_000,
  levelsPlayedSinceUnlock: 3,
  levelsSinceLastInterstitial: 3,
  ...overrides,
});

describe('adsGate unlock & day rollover', () => {
  it('unlocks when chapter 1 last level is completed with stars > 0', () => {
    expect(isAdsUnlocked({ completedLevels: {} })).toBe(false);
    expect(isAdsUnlocked({ completedLevels: { '5': { stars: 3 } } })).toBe(false);
    expect(isAdsUnlocked({ completedLevels: { '6': { stars: 0 } } })).toBe(false);
    expect(isAdsUnlocked({ completedLevels: { '6': { stars: 1 } } })).toBe(true);
    expect(isAdsUnlocked({ completedLevels: { 'level-6': { stars: 2 } } })).toBe(true);
    expect(isAdsUnlocked({ completedLevels: { 'chapter-1/level-6': { stars: 3 } } })).toBe(true);
  });

  it('requires existing chapter-1 finishers to play 3 levels after update', () => {
    const synced = syncUnlockState(
      createDefaultAdsState(toLocalDayKey(NOW)),
      { completedLevels: { '6': { stars: 3 } } },
      NOW,
    );
    expect(synced.unlockedAt).toBe(NOW);
    expect(synced.levelsPlayedSinceUnlock).toBe(0);
    expect(canShowInterstitial(CTX, synced, NOW)).toEqual({ ok: false, reason: 'notEnoughLevels' });
    const two = recordAdventureLevelPlayed(
      recordAdventureLevelPlayed(synced, true, NOW),
      true,
      NOW,
    );
    expect(canShowInterstitial(CTX, two, NOW)).toEqual({ ok: false, reason: 'notEnoughLevels' });
    const three = recordAdventureLevelPlayed(two, true, NOW);
    expect(canShowInterstitial(CTX, three, NOW)).toEqual({ ok: true });
  });

  it('resets daily counters on local day change while preserving timestamps & level counters', () => {
    const state = recordInterstitialShown(recordRewardedShown('lives', makeState(), NOW), NOW);
    const rolled = normalizeAdsStateForDay(state, NEXT_DAY);
    expect(rolled.dayKey).toBe(toLocalDayKey(NEXT_DAY));
    expect(rolled.dailyCounts).toEqual({
      rewardedLives: 0,
      rewardedDoubleCoins: 0,
      rewardedTotal: 0,
      interstitials: 0,
    });
    expect(rolled.lastRewardedAt).toBe(NOW);
    expect(rolled.lastInterstitialAt).toBe(NOW);
    expect(rolled.levelsPlayedSinceUnlock).toBe(3);
  });
});

describe('adsGate rewarded & interstitial rules', () => {
  it('enforces availability, unlock and per-kind / total rewarded caps', () => {
    const locked = createDefaultAdsState(toLocalDayKey(NOW));
    expect(canOfferRewarded('lives', locked, NOW, { isAvailable: false })).toEqual({
      ok: false,
      reason: 'notAvailable',
    });
    expect(canOfferRewarded('lives', locked, NOW)).toEqual({ ok: false, reason: 'locked' });

    let state = makeState();
    for (let i = 0; i < ADS_CONFIG.rewarded.livesPerDay; i += 1) {
      expect(canOfferRewarded('lives', state, NOW)).toEqual({ ok: true });
      state = recordRewardedShown('lives', state, NOW);
    }
    expect(canOfferRewarded('lives', state, NOW)).toEqual({ ok: false, reason: 'dailyCap' });
    expect(canOfferRewarded('doubleCoins', state, NOW)).toEqual({ ok: true });
    for (let i = 0; i < ADS_CONFIG.rewarded.doubleCoinsPerDay; i += 1) {
      state = recordRewardedShown('doubleCoins', state, NOW);
    }
    expect(canOfferRewarded('doubleCoins', state, NOW)).toEqual({ ok: false, reason: 'dailyCap' });
    expect(canOfferRewarded('lives', state, NEXT_DAY)).toEqual({ ok: true });

    const totalCapped = makeState({
      dailyCounts: {
        rewardedLives: 4,
        rewardedDoubleCoins: 4,
        rewardedTotal: 12,
        interstitials: 0,
      },
    });
    expect(canOfferRewarded('lives', totalCapped, NOW)).toEqual({ ok: false, reason: 'dailyCap' });
  });

  it('returns every interstitial rejection reason and allows eligible shows', () => {
    const ok = makeState();
    const cases: ReadonlyArray<readonly [InterstitialContext, AdsState, string]> = [
      [{ ...CTX, isAvailable: false }, ok, 'notAvailable'],
      [{ ...CTX, isUnlocked: false }, ok, 'locked'],
      [{ ...CTX, isAdventure: false }, ok, 'notAdventure'],
      [{ ...CTX, otherPromptShown: true }, ok, 'otherPromptShown'],
      [{ ...CTX, isFirstLevelOfSession: true }, ok, 'firstLevelOfSession'],
      [CTX, makeState({ dailyCounts: { ...ok.dailyCounts, interstitials: 6 } }), 'dailyCap'],
      [CTX, makeState({ lastRewardedAt: NOW - 299_999 }), 'afterRewarded'],
      [CTX, makeState({ lastInterstitialAt: NOW - 239_999 }), 'tooSoon'],
      [
        CTX,
        makeState({ lastInterstitialAt: NOW - 600_000, levelsSinceLastInterstitial: 2 }),
        'notEnoughLevels',
      ],
    ];
    for (const [ctx, state, reason] of cases) {
      expect(canShowInterstitial(ctx, state, NOW)).toEqual({ ok: false, reason });
    }
    expect(canShowInterstitial(CTX, ok, NOW)).toEqual({ ok: true });
  });
});
