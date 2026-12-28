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
  id: 'd2-001',
  family: 'classicTight',
  families: ['classicTight'],
  tier: 1,
  nbRow: 6,
  nbCol: 6,
  totalPoint: 4,
  coups: 5,
  optimum: 4,
  greedyMoves: 6,
  optimalCount: 1,
  decoyCount: 2,
  difficulty: 65,
  botSolveRate: 0.16,
  preList: [],
  sampleSolution: [],
};

describe('dailyVictoryProcessor — v2 stones, discovery & hint cap', () => {
  beforeEach(async () => {
    const mem = createMemoryStorage();
    setDailyStoragePort(mem);
    setEconomyStoragePort(mem);
    setSanctuaryStoragePort(mem);
    resetDiscoveryServiceForTest();
    setDailyClock({ now: () => Date.UTC(2026, 11, 29, 12, 0, 0) });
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

  it('caps stars to 1 when hintUsed is true while keeping streak intact', async () => {
    setFeatureFlagOverride('sanctuaries', true);
    setFeatureFlagOverride('dailyPlus', true);
    const out = await finalizeDailyVictory({
      dateKey: '2026-12-29',
      puzzle: SAMPLE_PUZZLE,
      moves: 4,
      hintUsed: true,
      latestStorage: DEFAULT_DAILY_STORAGE_DATA,
      onSolveRateLoaded: () => {},
    });
    expect(out.summary.stars).toBe(1);
    expect(out.summary.hintUsed).toBe(true);
    expect(out.summary.stonesEarned).toBe(0);
    expect(out.nextData.currentStreak).toBe(1);
    expect(out.nextData.history['2026-12-29']?.hintUsed).toBe(true);
  });

  it('awards 1 stone only on 3 stars, 0 on 2 stars or replay, and enqueues streakFreeze on day 7', async () => {
    setFeatureFlagOverride('sanctuaries', true);
    setFeatureFlagOverride('dailyPlus', true);
    setFeatureFlagOverride('discovery', true);

    const twoStars = await finalizeDailyVictory({
      dateKey: '2026-12-28',
      puzzle: SAMPLE_PUZZLE,
      moves: 5,
      latestStorage: DEFAULT_DAILY_STORAGE_DATA,
      onSolveRateLoaded: () => {},
    });
    expect(twoStars.summary.stars).toBe(2);
    expect(twoStars.summary.stonesEarned).toBe(0);

    const day6 = {
      ...DEFAULT_DAILY_STORAGE_DATA,
      currentStreak: 6,
      bestStreak: 6,
      lastCompletedDate: '2026-12-28',
    };
    const first = await finalizeDailyVictory({
      dateKey: '2026-12-29',
      puzzle: SAMPLE_PUZZLE,
      moves: 4,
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
      dateKey: '2026-12-29',
      puzzle: SAMPLE_PUZZLE,
      moves: 4,
      latestStorage: first.nextData,
      onSolveRateLoaded: () => {},
    });
    expect(replay.summary.isFirstCompletionToday).toBe(false);
    expect(replay.summary.stonesEarned).toBe(0);
  }, 15_000);
});
