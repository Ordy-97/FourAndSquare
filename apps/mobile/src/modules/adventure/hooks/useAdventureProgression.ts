import { useCallback, useMemo } from 'react';
import type { LevelRecord } from '../../economy/index.js';
import type { AdventureLevel, Chapter } from '../model/types.js';
import {
  getActiveLevel,
  isChapterUnlocked as checkChapterUnlocked,
  isLevelUnlocked as checkLevelUnlocked,
  isLastLevelCompleted,
} from '../services/progression.js';

export interface AdventureProgressionParams {
  readonly chapters: readonly Chapter[];
  readonly boughtChapters: readonly string[];
  readonly totalStars: number;
  readonly coins: number;
  readonly completedLevels: Record<string, LevelRecord>;
}

function useChapterUnlockFn(boughtChapters: readonly string[], totalStars: number, coins: number) {
  return useCallback(
    (chapter: Chapter): boolean => {
      const isBought = boughtChapters.includes(chapter.id);
      const req = chapter.unlockRequirement;
      const starsReq = req?.starsRequired ?? undefined;
      return checkChapterUnlocked({
        starsTotal: totalStars,
        price: req?.coinsPrice ?? 0,
        isBought,
        starsRequired: starsReq,
      });
    },
    [boughtChapters, totalStars, coins],
  );
}

export function useAdventureProgression(params: AdventureProgressionParams) {
  const { chapters, boughtChapters, totalStars, coins, completedLevels } = params;
  const allLevels = useMemo(() => chapters.flatMap((c) => c.levels), [chapters]);
  const isChapterUnlocked = useChapterUnlockFn(boughtChapters, totalStars, coins);

  const isLevelUnlocked = useCallback(
    (level: AdventureLevel): boolean => {
      const parentChapter = chapters.find((c) => c.id === level.chapterId);
      const chapterOk = parentChapter ? isChapterUnlocked(parentChapter) : false;
      return checkLevelUnlocked(level.number, completedLevels, chapterOk);
    },
    [chapters, isChapterUnlocked, completedLevels],
  );

  const isChapterUnlockedById = useCallback(
    (chapterId: string): boolean => {
      const c = chapters.find((chap) => chap.id === chapterId);
      return c ? isChapterUnlocked(c) : false;
    },
    [chapters, isChapterUnlocked],
  );

  const activeLevel = useMemo(
    () => getActiveLevel(allLevels, completedLevels, isChapterUnlockedById),
    [allLevels, completedLevels, isChapterUnlockedById],
  );

  const isLastCompleted = useMemo(
    () => isLastLevelCompleted(chapters, completedLevels),
    [chapters, completedLevels],
  );

  return { allLevels, activeLevel, isChapterUnlocked, isLevelUnlocked, isLastCompleted };
}
