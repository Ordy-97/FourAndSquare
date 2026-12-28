import {
  dailyPuzzlePoolSchema,
  getDailyPuzzleIndex,
  isDiscoveryDayIndex,
  toUtcDateKey,
  type DailyPuzzleEntry,
  type DailyPuzzlePoolV2,
} from '@fourandsquare/game-core';
import { getDailyClock } from './dailyClock.js';

export interface DailyPuzzleContext {
  readonly dateKey: string;
  readonly puzzle: DailyPuzzleEntry;
  readonly dayIndex: number;
  readonly isDiscoveryDay: boolean;
}

let cachedPool: DailyPuzzlePoolV2 | null = null;

export async function loadDailyPuzzlePool(): Promise<DailyPuzzlePoolV2> {
  if (cachedPool) return cachedPool;
  const mod = (await import('../data/dailyPuzzles.v2.json')) as { readonly default: unknown };
  const parsed = dailyPuzzlePoolSchema.parse(mod.default);
  cachedPool = parsed;
  return parsed;
}

export async function getDailyPuzzleContextForDate(
  utcDateKey: string,
): Promise<DailyPuzzleContext> {
  const pool = await loadDailyPuzzlePool();
  const dayIndex = getDailyPuzzleIndex(utcDateKey, pool.puzzles.length, pool.epochUtc);
  const puzzle = pool.puzzles[dayIndex];
  if (!puzzle) throw new Error(`Daily puzzle missing at index ${dayIndex}`);
  return {
    dateKey: utcDateKey,
    puzzle,
    dayIndex,
    isDiscoveryDay: isDiscoveryDayIndex(pool.puzzles, dayIndex),
  };
}

export async function getDailyPuzzleForDate(utcDateKey: string): Promise<DailyPuzzleEntry> {
  const ctx = await getDailyPuzzleContextForDate(utcDateKey);
  return ctx.puzzle;
}

export async function getTodayDailyPuzzle(): Promise<DailyPuzzleContext> {
  return getDailyPuzzleContextForDate(toUtcDateKey(getDailyClock().now()));
}
