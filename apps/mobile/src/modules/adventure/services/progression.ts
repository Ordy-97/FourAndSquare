import type { LevelRecord } from '../../economy/index.js';
import { CHAPTER_2_REQUIRED_STARS } from '../config/index.js';
import type { AdventureLevel, Chapter } from '../model/types.js';

export interface ChapterUnlockParams {
  readonly starsTotal: number;
  readonly price: number;
  readonly isBought: boolean;
  readonly starsRequired?: number;
}

export function isChapterUnlocked(
  paramsOrStars: ChapterUnlockParams | number,
  _coins?: number,
  price?: number,
  isBought?: boolean,
): boolean {
  if (typeof paramsOrStars === 'object') {
    if (paramsOrStars.isBought) return true;
    if (paramsOrStars.price <= 0) return true;
    const req = paramsOrStars.starsRequired ?? CHAPTER_2_REQUIRED_STARS;
    return paramsOrStars.starsTotal >= req;
  }
  if (isBought) return true;
  if ((price ?? 0) <= 0) return true;
  return paramsOrStars >= CHAPTER_2_REQUIRED_STARS;
}

export function isLevelUnlocked(
  levelNumber: number,
  completedLevels: Record<string, LevelRecord>,
  chapterUnlocked: boolean,
): boolean {
  if (!chapterUnlocked) return false;
  if (levelNumber <= 1) return true;

  const previousRecord = completedLevels[String(levelNumber - 1)];
  return Boolean(previousRecord && previousRecord.stars > 0);
}

export function getActiveLevel(
  levels: readonly AdventureLevel[],
  completedLevels: Record<string, LevelRecord>,
  isChapterUnlockedFn: (chapterId: string) => boolean,
): AdventureLevel | null {
  if (levels.length === 0) return null;

  const unlockedLevels = levels.filter((lvl) => {
    const chapterOk = isChapterUnlockedFn(lvl.chapterId);
    return isLevelUnlocked(lvl.number, completedLevels, chapterOk);
  });

  if (unlockedLevels.length === 0) return null;

  const firstIncomplete = unlockedLevels.find((lvl) => {
    const record = completedLevels[String(lvl.number)];
    return !record || record.stars === 0;
  });

  return firstIncomplete ?? unlockedLevels[unlockedLevels.length - 1] ?? null;
}

export function resolveNextActiveLevel(
  levels: readonly AdventureLevel[],
  completedLevels: Record<string, LevelRecord>,
): AdventureLevel | null {
  if (levels.length === 0) return null;
  const sorted = [...levels].sort((a, b) => a.number - b.number);
  const firstIncomplete = sorted.find((lvl) => {
    const record = completedLevels[String(lvl.number)];
    return !record || record.stars <= 0;
  });
  return firstIncomplete ?? null;
}

export function isLastLevelCompleted(
  chapters: readonly Chapter[],
  completedLevels: Record<string, LevelRecord>,
): boolean {
  if (chapters.length === 0) return false;
  const lastChapter = chapters[chapters.length - 1];
  if (!lastChapter || lastChapter.levels.length === 0) return false;
  const lastLevel = lastChapter.levels[lastChapter.levels.length - 1];
  if (!lastLevel) return false;
  const record = completedLevels[lastLevel.id] ?? completedLevels[String(lastLevel.number)];
  return Boolean(record && record.stars > 0);
}
