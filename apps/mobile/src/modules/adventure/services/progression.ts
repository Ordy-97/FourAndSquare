import type { LevelRecord } from '../../economy/index.js';
import { CHAPTER_2_REQUIRED_STARS } from '../config/index.js';
import type { AdventureLevel } from '../model/types.js';

export function isChapterUnlocked(
  starsTotal: number,
  _coins: number,
  price: number,
  isBought: boolean,
): boolean {
  if (isBought) return true;
  if (price <= 0) return true;
  return starsTotal >= CHAPTER_2_REQUIRED_STARS;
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
