import type { LevelConfig } from '../../config/index.js';
import { parseLevelConfig } from '../../config/index.js';
import { DAILY_EPOCH_UTC, DAILY_TIER5_START_INDEX, type DailyFamilyId } from './dailyConfig.js';
import type { DailyPuzzleEntry } from './types.js';

export { DAILY_EPOCH_UTC };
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
  return Date.UTC(Number(yStr), Number(mStr) - 1, Number(dStr));
}

export function getDaysSinceEpoch(utcDateKey: string, epochUtc = DAILY_EPOCH_UTC): number {
  return Math.floor((parseUtcDateMs(utcDateKey) - parseUtcDateMs(epochUtc)) / ONE_DAY_MS);
}

export function getDailyPuzzleIndex(
  utcDateKey: string,
  poolSize: number,
  epochUtc = DAILY_EPOCH_UTC,
): number {
  if (poolSize <= 0) return 0;
  const days = getDaysSinceEpoch(utcDateKey, epochUtc);
  if (days >= 0 && days < poolSize) return days;
  if (days >= poolSize && poolSize > DAILY_TIER5_START_INDEX) {
    const tier5Len = poolSize - DAILY_TIER5_START_INDEX;
    return DAILY_TIER5_START_INDEX + ((days - poolSize) % tier5Len);
  }
  return ((days % poolSize) + poolSize) % poolSize;
}

export function getMsUntilNextUtcMidnight(nowMs: number): number {
  const d = new Date(nowMs);
  const nextMidnight = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
  return Math.max(0, nextMidnight - nowMs);
}

export function computeDailyStars(
  moves: number,
  optimum: number,
  maxMoves: number,
  hintUsed = false,
): 0 | 1 | 2 | 3 {
  if (moves > maxMoves || moves <= 0) return 0;
  if (hintUsed) return 1;
  if (moves <= optimum) return 3;
  if (moves <= optimum + 1) return 2;
  return 1;
}

export function getDiscoveryDayIndices(
  puzzles: readonly Pick<DailyPuzzleEntry, 'family' | 'families'>[],
): ReadonlyMap<DailyFamilyId, number> {
  const map = new Map<DailyFamilyId, number>();
  puzzles.forEach((p, idx) => {
    for (const fam of p.families) {
      if (!map.has(fam)) map.set(fam, idx);
    }
  });
  return map;
}

export function isDiscoveryDayIndex(
  puzzles: readonly Pick<DailyPuzzleEntry, 'family' | 'families'>[],
  dayIndex: number,
): boolean {
  const firstDays = getDiscoveryDayIndices(puzzles);
  for (const firstIdx of firstDays.values()) {
    if (firstIdx === dayIndex) return true;
  }
  return false;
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
    inactiveDots: entry.inactiveDots ?? [],
    pointToHit: entry.pointToHit ?? null,
    modifiers: entry.modifiers ?? [],
    objective: entry.objective,
    allowTilted: entry.allowTilted,
    squareSizes: entry.squareSizes,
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
