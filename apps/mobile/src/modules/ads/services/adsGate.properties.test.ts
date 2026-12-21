import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { ADS_CONFIG } from '../config/adsConfig.js';
import { createDefaultAdsState, type AdsState, type RewardedAdKind } from '../model/index.js';
import {
  canOfferRewarded,
  canShowInterstitial,
  recordAdventureLevelPlayed,
  recordInterstitialShown,
  recordRewardedShown,
  toLocalDayKey,
} from './adsGate.js';

const START_DAY = new Date(2026, 7, 1, 10, 0, 0).getTime();
const NEXT_DAY = new Date(2026, 7, 2, 10, 0, 0).getTime();

describe('adsGate properties (fast-check)', () => {
  it('maintains rewarded counter invariants and never exceeds caps within a day', () => {
    const opsArb = fc.array(fc.constantFrom<RewardedAdKind>('lives', 'doubleCoins'), {
      minLength: 0,
      maxLength: 40,
    });
    fc.assert(
      fc.property(opsArb, (ops) => {
        let state: AdsState = {
          ...createDefaultAdsState(toLocalDayKey(START_DAY)),
          unlockedAt: START_DAY,
        };
        for (const kind of ops) {
          if (canOfferRewarded(kind, state, START_DAY).ok) {
            state = recordRewardedShown(kind, state, START_DAY);
          }
          expect(state.dailyCounts.rewardedTotal).toBe(
            state.dailyCounts.rewardedLives + state.dailyCounts.rewardedDoubleCoins,
          );
          expect(state.dailyCounts.rewardedLives).toBeLessThanOrEqual(
            ADS_CONFIG.rewarded.livesPerDay,
          );
          expect(state.dailyCounts.rewardedDoubleCoins).toBeLessThanOrEqual(
            ADS_CONFIG.rewarded.doubleCoinsPerDay,
          );
          expect(state.dailyCounts.rewardedTotal).toBeLessThanOrEqual(
            ADS_CONFIG.rewarded.totalPerDay,
          );
        }
      }),
    );
  });

  it('always resets daily counts to zero after crossing to a new local day', () => {
    const countsArb = fc.record({
      lives: fc.integer({ min: 0, max: 5 }),
      doubleCoins: fc.integer({ min: 0, max: 6 }),
      interstitials: fc.integer({ min: 0, max: 6 }),
    });
    fc.assert(
      fc.property(countsArb, ({ lives, doubleCoins, interstitials }) => {
        let state: AdsState = {
          ...createDefaultAdsState(toLocalDayKey(START_DAY)),
          unlockedAt: START_DAY,
          levelsPlayedSinceUnlock: 3,
          levelsSinceLastInterstitial: 3,
        };
        for (let i = 0; i < lives; i += 1) state = recordRewardedShown('lives', state, START_DAY);
        for (let i = 0; i < doubleCoins; i += 1) {
          state = recordRewardedShown('doubleCoins', state, START_DAY);
        }
        for (let i = 0; i < interstitials; i += 1) {
          state = recordInterstitialShown(state, START_DAY);
        }
        expect(canOfferRewarded('lives', state, NEXT_DAY)).toEqual({ ok: true });
        expect(canOfferRewarded('doubleCoins', state, NEXT_DAY)).toEqual({ ok: true });
        const afterThree = recordAdventureLevelPlayed(
          recordAdventureLevelPlayed(
            recordAdventureLevelPlayed(state, true, NEXT_DAY),
            true,
            NEXT_DAY,
          ),
          true,
          NEXT_DAY,
        );
        expect(
          canShowInterstitial(
            {
              isAvailable: true,
              isUnlocked: true,
              isAdventure: true,
              isFirstLevelOfSession: false,
              otherPromptShown: false,
            },
            afterThree,
            NEXT_DAY,
          ),
        ).toEqual({ ok: true });
      }),
    );
  });
});
