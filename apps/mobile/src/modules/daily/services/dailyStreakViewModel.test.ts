import { describe, expect, it } from 'vitest';
import { DEFAULT_DAILY_STORAGE_DATA } from '../model/schema.js';
import { buildDailyStreakViewModel } from './dailyStreakViewModel.js';

describe('buildDailyStreakViewModel', () => {
  it('builds a Mon-Sun week strip with done, frozen, todayPending and future days', () => {
    // 2026-12-09 is a Wednesday (Mon=07, Tue=08, Wed=09, Thu=10..Sun=13)
    const vm = buildDailyStreakViewModel(
      {
        ...DEFAULT_DAILY_STORAGE_DATA,
        currentStreak: 4,
        bestStreak: 7,
        lastCompletedDate: '2026-12-07',
        lastFreezeDate: '2026-12-08',
        freezes: 1,
        history: {
          '2026-12-07': {
            puzzleId: 'daily-001',
            stars: 3,
            moves: 2,
            attemptsToWin: 1,
            completedAtMs: 1,
          },
        },
      },
      '2026-12-09',
      true,
    );

    expect(vm.streak).toBe(4);
    expect(vm.bestStreak).toBe(7);
    expect(vm.solvedToday).toBe(false);
    expect(vm.savedByFreeze).toBe(true);
    expect(vm.freezes).toBe(1);
    expect(vm.weekDays.map((d) => d.status)).toEqual([
      'done',
      'frozen',
      'todayPending',
      'future',
      'future',
      'future',
      'future',
    ]);
    expect(vm.nextChest?.milestoneDays).toBe(7);
    expect(vm.nextChest?.remainingDays).toBe(3);
  });

  it('marks today as done when today exists in history', () => {
    const vm = buildDailyStreakViewModel(
      {
        ...DEFAULT_DAILY_STORAGE_DATA,
        currentStreak: 2,
        bestStreak: 2,
        lastCompletedDate: '2026-12-09',
        history: {
          '2026-12-09': {
            puzzleId: 'daily-003',
            stars: 2,
            moves: 4,
            attemptsToWin: 1,
            completedAtMs: 2,
          },
        },
      },
      '2026-12-09',
      true,
    );

    expect(vm.solvedToday).toBe(true);
    expect(vm.savedByFreeze).toBe(false);
    expect(vm.weekDays[2]?.status).toBe('done');
    expect(vm.nextChest?.milestoneDays).toBe(3);
  });
});
