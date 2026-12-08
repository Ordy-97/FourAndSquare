import type { LevelConfig } from '../../config/index.js';
import { parseLevelConfig } from '../../config/index.js';
import type { DailyPuzzleEntry } from './types.js';

export const DAILY_EPOCH_UTC = '2026-12-07';
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export function toUtcDateKey(nowMs: number): string {
  const d = new Date(nowMs);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseUtcDateMs(utcDateKey: string): number {
  const [yStr, mStr, dStr] = utcDateKey.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  const day = Number(dStr);
  return Date.UTC(year, month - 1, day);
}

export function getDaysSinceEpoch(utcDateKey: string, epochUtc = DAILY_EPOCH_UTC): number {
  const diff = parseUtcDateMs(utcDateKey) - parseUtcDateMs(epochUtc);
  return Math.floor(diff / ONE_DAY_MS);
}

export function getDailyPuzzleIndex(
  utcDateKey: string,
  poolSize: number,
  epochUtc = DAILY_EPOCH_UTC,
): number {
  if (poolSize <= 0) return 0;
  const days = getDaysSinceEpoch(utcDateKey, epochUtc);
  return ((days % poolSize) + poolSize) % poolSize;
}

export function getMsUntilNextUtcMidnight(nowMs: number): number {
  const d = new Date(nowMs);
  const nextMidnight = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
  return Math.max(0, nextMidnight - nowMs);
}

export function computeDailyStars(moves: number, optimum: number, maxMoves: number): 0 | 1 | 2 | 3 {
  if (moves > maxMoves || moves <= 0) return 0;
  if (moves <= optimum) return 3;
  if (moves <= optimum + 1) return 2;
  return 1;
}

export function toDailyLevelConfig(entry: DailyPuzzleEntry): LevelConfig {
  return parseLevelConfig({
    nbRow: entry.nbRow,
    nbCol: entry.nbCol,
    only: true,
    iaLevel: 0,
    totalPoint: entry.totalPoint,
    coups: entry.coups,
    preList: entry.preList.map((point) => ({ point, player: 'player1' })),
    bonusPolicy: {
      allowed: 'none',
      pure: true,
      starsRequireNoBonus: true,
    },
    stars: {
      metric: 'moves',
      three: entry.optimum,
      two: entry.optimum + 1,
    },
  });
}
