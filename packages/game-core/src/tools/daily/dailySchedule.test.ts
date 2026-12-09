import { describe, expect, it } from 'vitest';
import {
  computeDailyStars,
  DAILY_EPOCH_UTC,
  getDailyPuzzleIndex,
  getDaysSinceEpoch,
  getMsUntilNextUtcMidnight,
  toDailyLevelConfig,
  toUtcDateKey,
  type DailyPuzzleEntry,
} from './index.js';

describe('dailySchedule', () => {
  it('computes UTC date keys and puzzle indices deterministically across days', () => {
    const day0Ms = Date.UTC(2026, 11, 7, 14, 30, 0);
    const day1Ms = Date.UTC(2026, 11, 8, 0, 5, 0);

    expect(toUtcDateKey(day0Ms)).toBe('2026-12-07');
    expect(toUtcDateKey(day1Ms)).toBe('2026-12-08');
    expect(getDaysSinceEpoch('2026-12-07', DAILY_EPOCH_UTC)).toBe(0);
    expect(getDaysSinceEpoch('2026-12-08', DAILY_EPOCH_UTC)).toBe(1);

    expect(getDailyPuzzleIndex('2026-12-07', 120)).toBe(0);
    expect(getDailyPuzzleIndex('2026-12-08', 120)).toBe(1);
    expect(getDailyPuzzleIndex('2027-04-06', 120)).toBe(0);
    expect(getDailyPuzzleIndex('2026-12-06', 120)).toBe(119);
  });

  it('computes ms until next UTC midnight', () => {
    const ms = getMsUntilNextUtcMidnight(Date.UTC(2026, 11, 8, 22, 30, 0));
    expect(ms).toBe(90 * 60 * 1000);
  });

  it('computes daily stars based on optimum and maxMoves', () => {
    expect(computeDailyStars(3, 3, 5)).toBe(3);
    expect(computeDailyStars(4, 3, 5)).toBe(2);
    expect(computeDailyStars(5, 3, 5)).toBe(1);
    expect(computeDailyStars(6, 3, 5)).toBe(0);
  });

  it('converts a DailyPuzzleEntry into a pure solo LevelConfig', () => {
    const entry: DailyPuzzleEntry = {
      id: 'daily-001',
      tier: 0,
      nbRow: 5,
      nbCol: 5,
      totalPoint: 2,
      coups: 4,
      optimum: 2,
      greedyMoves: 3,
      optimalCount: 1,
      preList: [
        { row: 0, col: 0 },
        { row: 0, col: 1 },
        { row: 1, col: 0 },
      ],
      sampleSolution: [
        { row: 1, col: 1 },
        { row: 2, col: 2 },
      ],
    };

    const cfg = toDailyLevelConfig(entry);
    expect(cfg.nbRow).toBe(5);
    expect(cfg.nbCol).toBe(5);
    expect(cfg.only).toBe(true);
    expect(cfg.iaLevel).toBe(0);
    expect(cfg.totalPoint).toBe(2);
    expect(cfg.coups).toBe(4);
    expect(cfg.bonusPolicy?.pure).toBe(true);
    expect(cfg.bonusPolicy?.allowed).toBe('none');
    expect(cfg.stars).toEqual({ metric: 'moves', three: 2, two: 3 });
  });
});
