import { SHORT_CHAPTER_LEVEL_COUNT } from '../../sanctuary/index.js';
import type { AdventureLevel } from '../model/types.js';

export const SHORT_CHAPTER_STONE_QUOTAS = [2, 2, 3, 2, 2, 3] as const;
export const LONG_CHAPTER_STONE_QUOTAS = [2, 2, 2, 2, 3, 2, 2, 2, 2, 3] as const;

export function getChapterLevelStoneQuota(
  chapterLevelCount: number,
  indexInChapter: number,
): number {
  const table =
    chapterLevelCount === SHORT_CHAPTER_LEVEL_COUNT
      ? SHORT_CHAPTER_STONE_QUOTAS
      : LONG_CHAPTER_STONE_QUOTAS;
  const clamped = Math.max(0, Math.min(table.length - 1, indexInChapter));
  return table[clamped] ?? 2;
}

export function resolveLevelMaxStones(level: Pick<AdventureLevel, 'maxStones' | 'number'>): number {
  if (typeof level.maxStones === 'number') return level.maxStones;
  if (level.number <= 12) {
    return getChapterLevelStoneQuota(SHORT_CHAPTER_LEVEL_COUNT, (level.number - 1) % 6);
  }
  return getChapterLevelStoneQuota(10, (level.number - 13) % 10);
}

export function computeAdventureLevelStonesGain(params: {
  readonly level: Pick<AdventureLevel, 'maxStones' | 'number'>;
  readonly prevStars: number;
  readonly bestStars: number;
}): number {
  const cap = resolveLevelMaxStones(params.level);
  const prevClaimed = Math.min(cap, Math.max(0, params.prevStars));
  const bestClaimed = Math.min(cap, Math.max(0, params.bestStars));
  return Math.max(0, bestClaimed - prevClaimed);
}
