// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { DailyPuzzleEntry } from '@fourandsquare/game-core';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../../shared/config/index.js';
import { resetDiscoveryServiceForTest, useDiscoveryStore } from '../../discovery/index.js';
import { setEconomyStoragePort, useEconomyStore } from '../../economy/index.js';
import { setSanctuaryStoragePort, useSanctuaryStore } from '../../sanctuary/index.js';
import { DEFAULT_DAILY_STORAGE_DATA } from '../model/schema.js';
import { resetDailyClock, setDailyClock } from './dailyClock.js';
import { setDailyStoragePort } from '../storage/dailyStorage.js';
import { finalizeDailyVictory } from './dailyVictoryProcessor.js';

const SAMPLE_PUZZLE: DailyPuzzleEntry = {
  id: 'daily-test-1',
  tier: 1,
  nbRow: 5,
  nbCol: 5,
  totalPoint: 2,
  coups: 4,
  optimum: 2,
  greedyMoves: 3,
  optimalCount: 1,
  preList: [],
  sampleSolution: [],
};

describe('dailyVictoryProcessor — Lot 4 stones & discovery', () => {
  beforeEach(async () => {
    const mem = createMemoryStorage();
    setDailyStoragePort(mem);
    setEconomyStoragePort(mem);
    setSanctuaryStoragePort(mem);
    resetDiscoveryServiceForTest();
    setDailyClock({ now: () => Date.UTC(2026, 11, 8, 12, 0, 0) });
    resetFeatureFlagOverrides();
    await useEconomyStore.getState().reset();
    await useSanctuaryStore.getState().reset();
    await useDiscoveryStore.getState().reset();
  });

  afterEach(() => {
    resetFeatureFlagOverrides();
    resetDailyClock();
    resetDiscoveryServiceForTest();
  });

  it('awards 0 stones when dailyPlus flag is false', async () => {
    setFeatureFlagOverride('sanctuaries', true);
    setFeatureFlagOverride('dailyPlus', false);
    const out = await finalizeDailyVictory({
      dateKey: '2026-12-08',
      puzzle: SAMPLE_PUZZLE,
      moves: 2,
      latestStorage: DEFAULT_DAILY_STORAGE_DATA,
      onSolveRateLoaded: () => {},
    });
    expect(out.summary.stonesEarned).toBe(0);
    expect(out.summary.freezeEarned).toBe(false);
  });

  it('awards 1 stone only on 3 stars, 0 on 2 stars or replay, and enqueues streakFreeze on day 7', async () => {
    setFeatureFlagOverride('sanctuaries', true);
    setFeatureFlagOverride('dailyPlus', true);
    setFeatureFlagOverride('discovery', true);

    const twoStars = await finalizeDailyVictory({
      dateKey: '2026-12-07',
      puzzle: SAMPLE_PUZZLE,
      moves: 3,
      latestStorage: DEFAULT_DAILY_STORAGE_DATA,
      onSolveRateLoaded: () => {},
    });
    expect(twoStars.summary.stars).toBe(2);
    expect(twoStars.summary.stonesEarned).toBe(0);
    expect(useSanctuaryStore.getState().progress['chapter-1']?.stones ?? 0).toBe(0);

    const day6 = {
      ...DEFAULT_DAILY_STORAGE_DATA,
      currentStreak: 6,
      bestStreak: 6,
      lastCompletedDate: '2026-12-07',
    };
    const first = await finalizeDailyVictory({
      dateKey: '2026-12-08',
      puzzle: SAMPLE_PUZZLE,
      moves: 2,
      latestStorage: day6,
      onSolveRateLoaded: () => {},
    });
    expect(first.summary.stars).toBe(3);
    expect(first.summary.stonesEarned).toBe(1);
    expect(first.summary.freezeEarned).toBe(true);
    expect(useSanctuaryStore.getState().progress['chapter-1']?.stones).toBe(1);

    const disc = await useDiscoveryStore.getState().load();
    expect(disc.queue.includes('streakFreeze')).toBe(true);

    const replay = await finalizeDailyVictory({
      dateKey: '2026-12-08',
      puzzle: SAMPLE_PUZZLE,
      moves: 2,
      latestStorage: first.nextData,
      onSolveRateLoaded: () => {},
    });
    expect(replay.summary.isFirstCompletionToday).toBe(false);
    expect(replay.summary.stonesEarned).toBe(0);
    expect(useSanctuaryStore.getState().progress['chapter-1']?.stones).toBe(1);
  }, 15_000);
});
