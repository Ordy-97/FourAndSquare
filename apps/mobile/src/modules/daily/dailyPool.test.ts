import { describe, expect, it } from 'vitest';
import {
  DAILY_DIFFICULTY_CONFIG,
  DAILY_FAMILIES,
  DAILY_FAMILY_IDS,
  DAILY_FAMILY_TIERS,
  DAILY_POOL_SIZE,
  dailyPuzzlePoolSchema,
  replaySolutionCheck,
  toDailyLevelConfig,
  type DailyPuzzleEntry,
} from '@fourandsquare/game-core';
import rawPool from './data/dailyPuzzles.v2.json';

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2
    : (sorted[mid] ?? 0);
}

function assertEntryConstraints(
  p: DailyPuzzleEntry,
  prev: DailyPuzzleEntry | undefined,
  day: number,
): void {
  const dc = DAILY_DIFFICULTY_CONFIG;
  const tierCfg = DAILY_FAMILY_TIERS.find((t) => day >= t.startDay && day <= t.endDay);
  expect(p.tier).toBe(tierCfg?.tier);
  for (const fam of p.families) expect(tierCfg?.availableFamilies).toContain(fam);
  if (prev) expect(p.families.some((f) => prev.families.includes(f))).toBe(false);
  expect(p.optimum).toBeGreaterThanOrEqual(dc.minOptimum);
  expect(p.optimum).toBeLessThanOrEqual(dc.maxOptimum);
  expect(p.coups - p.optimum).toBe(dc.marginMoves);
  expect(p.optimalCount).toBeLessThanOrEqual(dc.maxOptimalSolutions);
  expect(p.greedyMoves > p.optimum || p.greedyMoves > p.coups).toBe(true);
  expect(p.decoyCount).toBeGreaterThanOrEqual(dc.minDecoys);
  expect(p.botSolveRate).toBeGreaterThanOrEqual(dc.botSolveRateMin);
  expect(p.botSolveRate).toBeLessThanOrEqual(dc.botSolveRateMax);
}

function assertReplayAndPurity(p: DailyPuzzleEntry): void {
  const cfg = toDailyLevelConfig(p);
  expect(cfg.only).toBe(true);
  expect(cfg.iaLevel).toBe(0);
  expect(cfg.bonusPolicy?.pure).toBe(true);
  const replay = replaySolutionCheck(cfg, p.sampleSolution);
  expect(replay.won).toBe(true);
  if (p.families.every((f) => DAILY_FAMILIES[f].requiresSetupMove)) {
    expect(replay.hasSetupMove).toBe(true);
  }
}

function assertBalanceAndCadence(puzzles: readonly DailyPuzzleEntry[]): void {
  const dc = DAILY_DIFFICULTY_CONFIG;
  const globalMed = median(puzzles.map((p) => p.difficulty));
  for (const fam of DAILY_FAMILY_IDS) {
    const items = puzzles.filter((p) => p.family === fam);
    expect(items.length).toBeGreaterThan(0);
    expect(
      Math.abs(median(items.map((p) => p.difficulty)) - globalMed) / globalMed,
    ).toBeLessThanOrEqual(dc.familyMedianMaxDeviation);
  }
  for (let i = 0; i < puzzles.length; i += 1) {
    const day = i + 1;
    const tierCfg = DAILY_FAMILY_TIERS.find((t) => day >= t.startDay && day <= t.endDay);
    if (!tierCfg || day < tierCfg.startDay + dc.maxGapBetweenFamilyAppearances) continue;
    const win = new Set(
      puzzles.slice(i - dc.maxGapBetweenFamilyAppearances + 1, i + 1).flatMap((p) => p.families),
    );
    for (const fam of tierCfg.availableFamilies) expect(win.has(fam)).toBe(true);
  }
}

describe('dailyPuzzles.v2.json pool validation (fast)', () => {
  it('validates schema, 182 unique puzzles, tiers, cadence, replay, bot band and family balance', () => {
    const pool = dailyPuzzlePoolSchema.parse(rawPool);
    expect(pool.version).toBe(2);
    expect(pool.epochUtc).toBe('2026-12-28');
    expect(pool.puzzles).toHaveLength(DAILY_POOL_SIZE);
    const seenIds = new Set<string>();
    const seenBoards = new Set<string>();
    for (const [i, p] of pool.puzzles.entries()) {
      expect(seenIds.has(p.id)).toBe(false);
      seenIds.add(p.id);
      const bk = `${p.nbRow}:${p.totalPoint}:${JSON.stringify(p.preList)}:${JSON.stringify(p.modifiers ?? [])}`;
      expect(seenBoards.has(bk)).toBe(false);
      seenBoards.add(bk);
      assertEntryConstraints(p, i > 0 ? pool.puzzles[i - 1] : undefined, i + 1);
      assertReplayAndPurity(p);
    }
    assertBalanceAndCadence(pool.puzzles);
  }, 30_000);
});
