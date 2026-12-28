import { describe, expect, it } from 'vitest';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { DAILY_STORAGE_KEY } from '../config/dailyConfig.js';
import { getDailyStorage, setDailyStoragePort } from './dailyStorage.js';

describe('dailyStorage migration to v3 (seenFamilies)', () => {
  it('migrates v2 data preserving streak, freezes, milestones and history including legacy daily-xxx', async () => {
    const mem = createMemoryStorage();
    await mem.setItem(
      DAILY_STORAGE_KEY,
      JSON.stringify({
        version: 2,
        data: {
          currentStreak: 9,
          bestStreak: 12,
          lastCompletedDate: '2026-12-28',
          freezes: 1,
          lastFreezeDate: '2026-12-25',
          claimedMilestones: [3, 7],
          hasSeenCoachIntro: true,
          activeAttemptDate: null,
          activeAttemptCount: 0,
          activeAttemptElapsedMs: 0,
          history: {
            '2026-12-28': {
              puzzleId: 'daily-022',
              stars: 3,
              moves: 2,
              attemptsToWin: 1,
              completedAtMs: Date.UTC(2026, 11, 28, 8, 0, 0),
            },
          },
        },
      }),
    );

    setDailyStoragePort(mem);
    const loaded = await getDailyStorage().load();
    expect(loaded.seenFamilies).toEqual([]);
    expect(loaded.currentStreak).toBe(9);
    expect(loaded.bestStreak).toBe(12);
    expect(loaded.freezes).toBe(1);
    expect(loaded.lastFreezeDate).toBe('2026-12-25');
    expect(loaded.claimedMilestones).toEqual([3, 7]);
    expect(loaded.history['2026-12-28']?.puzzleId).toBe('daily-022');
    expect(loaded.history['2026-12-28']?.stars).toBe(3);
  });

  it('migrates v1 data through v2 and v3 cleanly', async () => {
    const mem = createMemoryStorage();
    await mem.setItem(
      DAILY_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        data: {
          currentStreak: 4,
          bestStreak: 4,
          lastCompletedDate: '2026-12-20',
          claimedMilestones: [3],
          hasSeenCoachIntro: true,
          history: {},
        },
      }),
    );
    setDailyStoragePort(mem);
    const loaded = await getDailyStorage().load();
    expect(loaded.currentStreak).toBe(4);
    expect(loaded.freezes).toBe(0);
    expect(loaded.lastFreezeDate).toBeNull();
    expect(loaded.seenFamilies).toEqual([]);
  });
});
