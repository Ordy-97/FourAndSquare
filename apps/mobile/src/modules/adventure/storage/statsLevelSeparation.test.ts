import { beforeEach, describe, expect, it } from 'vitest';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import {
  getLevelStats,
  recordLevelResult,
  resetAdventureStatsForTests,
  setAdventureStatsStoragePort,
} from './statsStorage.js';

describe('Stats Storage: Level Separation and Isolation', () => {
  beforeEach(() => {
    const memory = createMemoryStorage();
    setAdventureStatsStoragePort(memory);
    resetAdventureStatsForTests(memory);
  });

  it('records level 3 and level 12 independently with zero cross-contamination', async () => {
    // 1. Level 3 is recorded (tester-01 data: 8 moves, 24553 ms)
    await recordLevelResult('level-3', {
      isVictory: true,
      movesCount: 8,
      durationMs: 24553,
      starsEarned: 3,
    });

    const statsL3 = getLevelStats('level-3');
    expect(statsL3.attempts).toBe(1);
    expect(statsL3.victories).toBe(1);
    expect(statsL3.totalMoves).toBe(8);
    expect(statsL3.averageMoves).toBe(8);
    expect(statsL3.totalDurationMs).toBe(24553);
    expect(statsL3.averageDurationMs).toBe(24553);

    // Level 12 must still be pristine
    const statsL12Initial = getLevelStats('level-12');
    expect(statsL12Initial.attempts).toBe(0);
    expect(statsL12Initial.totalDurationMs).toBe(0);

    // 2. Level 12 is recorded independently with different metrics
    await recordLevelResult('level-12', {
      isVictory: true,
      movesCount: 9,
      durationMs: 28400,
      starsEarned: 3,
    });

    const statsL12 = getLevelStats('level-12');
    expect(statsL12.attempts).toBe(1);
    expect(statsL12.totalMoves).toBe(9);
    expect(statsL12.totalDurationMs).toBe(28400);

    // Level 3 remains unmodified
    const statsL3After = getLevelStats('level-3');
    expect(statsL3After.attempts).toBe(1);
    expect(statsL3After.totalDurationMs).toBe(24553);
  });

  it('correctly aggregates averages per attempt across multiple attempts', async () => {
    await recordLevelResult('level-1', {
      isVictory: false,
      movesCount: 2,
      durationMs: 8000,
    });
    await recordLevelResult('level-1', {
      isVictory: true,
      movesCount: 4,
      durationMs: 12000,
      starsEarned: 3,
    });

    const stats = getLevelStats('level-1');
    expect(stats.attempts).toBe(2);
    expect(stats.victories).toBe(1);
    expect(stats.totalMoves).toBe(6);
    expect(stats.averageMoves).toBe(3); // 6 / 2
    expect(stats.totalDurationMs).toBe(20000);
    expect(stats.averageDurationMs).toBe(10000); // 20000 / 2
  });
});
