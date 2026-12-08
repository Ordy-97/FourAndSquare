import {
  dailyPuzzlePoolSchema,
  getDailyPuzzleIndex,
  toUtcDateKey,
  type DailyPuzzleEntry,
  type DailyPuzzlePoolV1,
} from '@fourandsquare/game-core';
import { getDailyClock } from './dailyClock.js';

let cachedPool: DailyPuzzlePoolV1 | null = null;

export async function loadDailyPuzzlePool(): Promise<DailyPuzzlePoolV1> {
  if (cachedPool) return cachedPool;
  const mod = (await import('../data/dailyPuzzles.v1.json')) as { readonly default: unknown };
  const parsed = dailyPuzzlePoolSchema.parse(mod.default);
  cachedPool = parsed;
  return parsed;
}

export async function getDailyPuzzleForDate(utcDateKey: string): Promise<DailyPuzzleEntry> {
  const pool = await loadDailyPuzzlePool();
  const idx = getDailyPuzzleIndex(utcDateKey, pool.puzzles.length, pool.epochUtc);
  const entry = pool.puzzles[idx];
  if (!entry) {
    throw new Error(`Daily puzzle missing at index ${idx}`);
  }
  return entry;
}

export async function getTodayDailyPuzzle(): Promise<{
  readonly dateKey: string;
  readonly puzzle: DailyPuzzleEntry;
}> {
  const dateKey = toUtcDateKey(getDailyClock().now());
  const puzzle = await getDailyPuzzleForDate(dateKey);
  return { dateKey, puzzle };
}
