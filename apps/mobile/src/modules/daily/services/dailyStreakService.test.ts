import { describe, expect, it } from 'vitest';
import { DEFAULT_DAILY_STORAGE_DATA } from '../model/schema.js';
import {
  getEffectiveStreak,
  isDailyUnlocked,
  recordDailyAttempt,
  recordDailyAttemptElapsed,
  recordDailyCompletion,
} from './dailyStreakService.js';

describe('dailyStreakService', () => {
  it('unlocks only after level 3 is completed', () => {
    expect(isDailyUnlocked({ '1': {}, '2': {} })).toBe(false);
    expect(isDailyUnlocked({ '1': {}, '2': {}, '3': {} })).toBe(true);
  });

  it('tracks attempts, rewards first daily win once, and grants 3/7/14 streak chests', () => {
    let data = DEFAULT_DAILY_STORAGE_DATA;
    data = recordDailyAttempt(data, '2026-12-07');
    data = recordDailyAttempt(data, '2026-12-07');

    const day1 = recordDailyCompletion(data, {
      dateKey: '2026-12-07',
      puzzleId: 'daily-001',
      stars: 3,
      moves: 2,
      nowMs: 1000,
    });
    expect(day1.isFirstCompletionToday).toBe(true);
    expect(day1.coinsEarned).toBe(100);
    expect(day1.todayRecord.attemptsToWin).toBe(2);
    expect(day1.nextData.currentStreak).toBe(1);
    expect(day1.streakChest).toBeNull();

    const replay = recordDailyCompletion(day1.nextData, {
      dateKey: '2026-12-07',
      puzzleId: 'daily-001',
      stars: 3,
      moves: 2,
      nowMs: 2000,
    });
    expect(replay.isFirstCompletionToday).toBe(false);
    expect(replay.coinsEarned).toBe(0);

    const day2 = recordDailyCompletion(day1.nextData, {
      dateKey: '2026-12-08',
      puzzleId: 'daily-002',
      stars: 2,
      moves: 3,
      nowMs: 3000,
    });
    expect(day2.nextData.currentStreak).toBe(2);
    expect(day2.coinsEarned).toBe(75);

    const day3 = recordDailyCompletion(day2.nextData, {
      dateKey: '2026-12-09',
      puzzleId: 'daily-003',
      stars: 1,
      moves: 4,
      nowMs: 4000,
    });
    expect(day3.nextData.currentStreak).toBe(3);
    expect(day3.streakChest?.milestoneDays).toBe(3);
    expect(day3.coinsEarned).toBe(50 + (day3.streakChest?.coins ?? 0));
  });

  it('resets effective streak when a day is missed', () => {
    const day1 = recordDailyCompletion(DEFAULT_DAILY_STORAGE_DATA, {
      dateKey: '2026-12-07',
      puzzleId: 'daily-001',
      stars: 3,
      moves: 2,
      nowMs: 1000,
    });
    expect(getEffectiveStreak(day1.nextData, '2026-12-07')).toBe(1);
    expect(getEffectiveStreak(day1.nextData, '2026-12-08')).toBe(1);
    expect(getEffectiveStreak(day1.nextData, '2026-12-09')).toBe(0);

    const dayAfterSkip = recordDailyCompletion(day1.nextData, {
      dateKey: '2026-12-09',
      puzzleId: 'daily-003',
      stars: 3,
      moves: 2,
      nowMs: 5000,
    });
    expect(dayAfterSkip.nextData.currentStreak).toBe(1);
    expect(dayAfterSkip.nextData.bestStreak).toBe(1);
  });

  it('accumulates elapsed ms across defeated attempts until first completion', () => {
    let data = recordDailyAttemptElapsed(DEFAULT_DAILY_STORAGE_DATA, '2026-12-18', 12_000);
    data = recordDailyAttemptElapsed(data, '2026-12-18', 8_000);
    expect(data.activeAttemptElapsedMs).toBe(20_000);

    const win = recordDailyCompletion(data, {
      dateKey: '2026-12-18',
      puzzleId: 'daily-018',
      stars: 3,
      moves: 4,
      nowMs: 1000,
      attemptElapsedMs: 15_000,
    });
    expect(win.todayRecord.totalTimeMs).toBe(35_000);
    expect(win.nextData.activeAttemptElapsedMs).toBe(0);
  });
});
