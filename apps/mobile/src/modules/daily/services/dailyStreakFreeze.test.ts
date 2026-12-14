// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../../shared/config/index.js';
import { analyticsService } from '../../../services/analyticsService.js';
import { DAILY_STORAGE_KEY } from '../config/dailyConfig.js';
import { DEFAULT_DAILY_STORAGE_DATA } from '../model/schema.js';
import { getDailyStorage, setDailyStoragePort } from '../storage/dailyStorage.js';
import {
  reconcileAndPersistDailyStreak,
  reconcileStreakFreezeInState,
} from './dailyStreakFreeze.js';
import { getEffectiveStreak, recordDailyCompletion } from './dailyStreakService.js';

describe('dailyStreakFreeze — Lot 4 migration & streak freeze', () => {
  beforeEach(() => {
    setDailyStoragePort(createMemoryStorage());
    resetFeatureFlagOverrides();
  });

  afterEach(() => {
    resetFeatureFlagOverrides();
    vi.restoreAllMocks();
  });

  it('migrates v1 daily storage to v2 with freezes=0 while preserving streak and history', async () => {
    const mem = createMemoryStorage();
    setDailyStoragePort(mem);
    await mem.setItem(
      DAILY_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        data: {
          currentStreak: 5,
          bestStreak: 9,
          lastCompletedDate: '2026-12-08',
          claimedMilestones: [3],
          hasSeenCoachIntro: true,
          history: {},
        },
      }),
    );

    const loaded = await getDailyStorage().load();
    expect(loaded.currentStreak).toBe(5);
    expect(loaded.bestStreak).toBe(9);
    expect(loaded.freezes).toBe(0);
    expect(loaded.lastFreezeDate).toBeNull();
  });

  it('earns +1 freeze on multiples of 7 days up to STREAK_FREEZE_MAX (2)', () => {
    const win = (data: typeof DEFAULT_DAILY_STORAGE_DATA, dateKey: string) =>
      recordDailyCompletion(data, { dateKey, puzzleId: dateKey, stars: 2, moves: 5, nowMs: 1000 });

    const d7 = win(
      {
        ...DEFAULT_DAILY_STORAGE_DATA,
        currentStreak: 6,
        bestStreak: 6,
        lastCompletedDate: '2026-12-06',
      },
      '2026-12-07',
    );
    expect(d7.nextData.currentStreak).toBe(7);
    expect(d7.nextData.freezes).toBe(1);
    expect(d7.freezeEarned).toBe(true);

    const d14 = win(
      { ...d7.nextData, currentStreak: 13, lastCompletedDate: '2026-12-13' },
      '2026-12-14',
    );
    expect(d14.nextData.freezes).toBe(2);
    expect(d14.freezeEarned).toBe(true);

    const d21 = win(
      { ...d14.nextData, currentStreak: 20, lastCompletedDate: '2026-12-20' },
      '2026-12-21',
    );
    expect(d21.nextData.freezes).toBe(2);
    expect(d21.freezeEarned).toBe(false);
  });

  it('consumes 1 freeze on 1 missed day, persists update, and tracks daily_streak_freeze_used', async () => {
    setFeatureFlagOverride('dailyPlus', true);
    const trackSpy = vi.spyOn(analyticsService, 'track').mockImplementation(() => {});
    await getDailyStorage().save({
      ...DEFAULT_DAILY_STORAGE_DATA,
      currentStreak: 7,
      bestStreak: 7,
      lastCompletedDate: '2026-12-01',
      freezes: 1,
    });

    const firstOpen = await reconcileAndPersistDailyStreak('2026-12-03');
    expect([
      firstOpen.freezesUsed,
      firstOpen.nextData.currentStreak,
      firstOpen.nextData.freezes,
    ]).toEqual([1, 7, 0]);
    expect(firstOpen.nextData.lastFreezeDate).toBe('2026-12-02');
    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'daily_streak_freeze_used',
      properties: { streak_days: 7 },
    });

    const secondOpen = await reconcileAndPersistDailyStreak('2026-12-03');
    expect(secondOpen.freezesUsed).toBe(0);
    const winNext = recordDailyCompletion(secondOpen.nextData, {
      dateKey: '2026-12-03',
      puzzleId: 'p-resumed',
      stars: 2,
      moves: 5,
      nowMs: 4000,
    });
    expect(winNext.nextData.currentStreak).toBe(8);
  });

  it('resets streak to 0 when 3 days are missed with 2 freezes while keeping both freezes', () => {
    const initial = {
      ...DEFAULT_DAILY_STORAGE_DATA,
      currentStreak: 14,
      bestStreak: 14,
      lastCompletedDate: '2026-12-01',
      freezes: 2,
    };
    const res = reconcileStreakFreezeInState(initial, '2026-12-05', true);
    expect(res.freezesUsed).toBe(0);
    expect(res.streakReset).toBe(true);
    expect(res.nextData.currentStreak).toBe(0);
    expect(res.nextData.freezes).toBe(2);
    expect(getEffectiveStreak(res.nextData, '2026-12-05', true)).toBe(0);
  });

  it('never drops streak or spends freezes when phone clock is rolled back', () => {
    const initial = {
      ...DEFAULT_DAILY_STORAGE_DATA,
      currentStreak: 7,
      bestStreak: 7,
      lastCompletedDate: '2026-12-08',
      freezes: 1,
    };
    const res = reconcileStreakFreezeInState(initial, '2026-12-06', true);
    expect(res.changed).toBe(false);
    expect(res.nextData.currentStreak).toBe(7);
    expect(res.nextData.freezes).toBe(1);
    expect(getEffectiveStreak(initial, '2026-12-06', true)).toBe(7);

    const winEarlier = recordDailyCompletion(initial, {
      dateKey: '2026-12-06',
      puzzleId: 'p-old',
      stars: 2,
      moves: 5,
      nowMs: 5000,
    });
    expect(winEarlier.nextData.currentStreak).toBe(7);
    expect(winEarlier.nextData.lastCompletedDate).toBe('2026-12-08');
  });
});
