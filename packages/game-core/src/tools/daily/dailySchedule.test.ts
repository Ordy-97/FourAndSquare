import { describe, expect, it } from 'vitest';
import {
  computeDailyStars,
  DAILY_EPOCH_UTC,
  DAILY_POOL_SIZE,
  DAILY_TIER5_START_INDEX,
  getDailyPuzzleIndex,
  getDaysSinceEpoch,
  getDiscoveryDayIndices,
  getMsUntilNextUtcMidnight,
  isDiscoveryDayIndex,
  toDailyLevelConfig,
  toUtcDateKey,
  type DailyPuzzleEntry,
} from './index.js';

describe('dailySchedule v2', () => {
  it('computes UTC date keys and loops strictly on Tier 5 after day 182', () => {
    const epochMs = Date.UTC(2026, 11, 28, 14, 30, 0);
    const day1Ms = Date.UTC(2026, 11, 29, 0, 5, 0);

    expect(DAILY_EPOCH_UTC).toBe('2026-12-28');
    expect(toUtcDateKey(epochMs)).toBe('2026-12-28');
    expect(toUtcDateKey(day1Ms)).toBe('2026-12-29');
    expect(getDaysSinceEpoch('2026-12-28')).toBe(0);
    expect(getDaysSinceEpoch('2026-12-29')).toBe(1);

    expect(getDailyPuzzleIndex('2026-12-28', DAILY_POOL_SIZE)).toBe(0);
    expect(getDailyPuzzleIndex('2026-12-29', DAILY_POOL_SIZE)).toBe(1);
    const day182Date = toUtcDateKey(epochMs + 181 * 86_400_000);
    const day183Date = toUtcDateKey(epochMs + 182 * 86_400_000);
    const day252Date = toUtcDateKey(epochMs + 251 * 86_400_000);
    const day253Date = toUtcDateKey(epochMs + 252 * 86_400_000);

    expect(getDailyPuzzleIndex(day182Date, DAILY_POOL_SIZE)).toBe(181);
    expect(getDailyPuzzleIndex(day183Date, DAILY_POOL_SIZE)).toBe(DAILY_TIER5_START_INDEX);
    expect(getDailyPuzzleIndex(day252Date, DAILY_POOL_SIZE)).toBe(181);
    expect(getDailyPuzzleIndex(day253Date, DAILY_POOL_SIZE)).toBe(DAILY_TIER5_START_INDEX);
  });

  it('computes ms until next UTC midnight', () => {
    const ms = getMsUntilNextUtcMidnight(Date.UTC(2026, 11, 28, 22, 30, 0));
    expect(ms).toBe(90 * 60 * 1000);
  });

  it('computes daily stars and caps at 1 star when hint is used', () => {
    expect(computeDailyStars(4, 4, 5)).toBe(3);
    expect(computeDailyStars(5, 4, 5)).toBe(2);
    expect(computeDailyStars(6, 4, 6)).toBe(1);
    expect(computeDailyStars(6, 4, 5)).toBe(0);
    expect(computeDailyStars(4, 4, 5, true)).toBe(1);
    expect(computeDailyStars(5, 4, 5, true)).toBe(1);
    expect(computeDailyStars(6, 4, 5, true)).toBe(0);
  });

  it('detects discovery days across families including combined entries', () => {
    const sample = [
      { family: 'classicTight' as const, families: ['classicTight' as const] },
      { family: 'maze' as const, families: ['maze' as const] },
      { family: 'classicTight' as const, families: ['classicTight' as const] },
      { family: 'goldRush' as const, families: ['goldRush' as const, 'aimBig' as const] },
    ];
    const disc = getDiscoveryDayIndices(sample);
    expect(disc.get('classicTight')).toBe(0);
    expect(disc.get('maze')).toBe(1);
    expect(disc.get('goldRush')).toBe(3);
    expect(disc.get('aimBig')).toBe(3);
    expect(isDiscoveryDayIndex(sample, 0)).toBe(true);
    expect(isDiscoveryDayIndex(sample, 2)).toBe(false);
    expect(isDiscoveryDayIndex(sample, 3)).toBe(true);
  });

  it('converts a DailyPuzzleEntry v2 with modifiers into a pure solo LevelConfig', () => {
    const entry: DailyPuzzleEntry = {
      id: 'd2-001',
      family: 'goldRush',
      families: ['goldRush'],
      tier: 2,
      nbRow: 6,
      nbCol: 6,
      totalPoint: 5,
      coups: 5,
      optimum: 4,
      greedyMoves: 6,
      optimalCount: 1,
      decoyCount: 2,
      difficulty: 68.5,
      botSolveRate: 0.16,
      preList: [
        { row: 0, col: 0 },
        { row: 0, col: 1 },
        { row: 1, col: 0 },
      ],
      sampleSolution: [
        { row: 1, col: 1 },
        { row: 2, col: 2 },
        { row: 3, col: 3 },
        { row: 4, col: 4 },
      ],
      modifiers: [{ type: 'gold', startsAtTurn: 1, dots: [{ row: 2, col: 2 }] }],
      inactiveDots: [{ row: 5, col: 5 }],
    };

    const cfg = toDailyLevelConfig(entry);
    expect(cfg.nbRow).toBe(6);
    expect(cfg.nbCol).toBe(6);
    expect(cfg.only).toBe(true);
    expect(cfg.iaLevel).toBe(0);
    expect(cfg.totalPoint).toBe(5);
    expect(cfg.coups).toBe(5);
    expect(cfg.modifiers).toHaveLength(1);
    expect(cfg.inactiveDots).toEqual([{ row: 5, col: 5 }]);
    expect(cfg.bonusPolicy?.pure).toBe(true);
    expect(cfg.bonusPolicy?.allowed).toBe('none');
    expect(cfg.stars).toEqual({ metric: 'moves', three: 4, two: 5 });
  });
});
