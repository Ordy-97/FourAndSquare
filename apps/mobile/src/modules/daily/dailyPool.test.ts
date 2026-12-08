import { describe, expect, it } from 'vitest';
import {
  dailyPuzzlePoolSchema,
  solvePuzzle,
  toDailyLevelConfig,
  type Point,
} from '@fourandsquare/game-core';
import rawPool from './data/dailyPuzzles.v1.json';

function canonicalKey(size: number, target: number, preList: readonly Point[]): string {
  const minR = Math.min(...preList.map((p) => p.row));
  const minC = Math.min(...preList.map((p) => p.col));
  const coords = preList
    .map((p) => `${p.row - minR},${p.col - minC}`)
    .sort()
    .join(';');
  return `${size}:${target}:${coords}`;
}

describe('dailyPuzzles.v1.json pool validation', () => {
  it('contains 120 unique, pure, solvable daily puzzles matching their stored optimum', () => {
    const pool = dailyPuzzlePoolSchema.parse(rawPool);
    expect(pool.version).toBe(1);
    expect(pool.puzzles.length).toBe(120);

    const seenBoards = new Set<string>();
    const seenIds = new Set<string>();

    for (const entry of pool.puzzles) {
      expect(seenIds.has(entry.id)).toBe(false);
      seenIds.add(entry.id);

      const boardKey = canonicalKey(entry.nbRow, entry.totalPoint, entry.preList);
      expect(seenBoards.has(boardKey)).toBe(false);
      seenBoards.add(boardKey);

      const cfg = toDailyLevelConfig(entry);
      expect(cfg.only).toBe(true);
      expect(cfg.iaLevel).toBe(0);
      expect(cfg.bonusPolicy?.allowed).toBe('none');
      expect(cfg.bonusPolicy?.pure).toBe(true);
      expect(cfg.bonusPolicy?.starsRequireNoBonus).toBe(true);

      const res = solvePuzzle(cfg);
      expect(res.isPlayable).toBe(true);
      expect(res.optimum).toBe(entry.optimum);
      expect(res.optimum).toBeLessThanOrEqual(entry.coups);
      expect(res.optimalCount === 1 || res.optimum < res.greedyMoves).toBe(true);
      expect(entry.sampleSolution.length).toBe(entry.optimum);
    }
  }, 30_000);
});
