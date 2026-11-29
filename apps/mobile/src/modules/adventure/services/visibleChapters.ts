import type { LevelRecord } from '../../economy/index.js';
import type { AdventureLevel, Chapter } from '../model/types.js';

export interface VisibleChaptersParams {
  readonly chapters: readonly Chapter[];
  readonly completedLevels: Record<string, LevelRecord>;
  readonly isLevelUnlocked: (level: AdventureLevel) => boolean;
}

export interface VisibleChaptersResult {
  readonly visibleChapters: readonly Chapter[];
  readonly hiddenChaptersCount: number;
  readonly currentChapterNumber: number;
  readonly nextRevealChapterNumber: number | null;
}

function hasChapterProgress(
  chapter: Chapter,
  completedLevels: Record<string, LevelRecord>,
  isLevelUnlocked: (level: AdventureLevel) => boolean,
): boolean {
  return chapter.levels.some((lvl) => {
    if (isLevelUnlocked(lvl)) return true;
    const record = completedLevels[String(lvl.number)];
    return Boolean(record && record.stars > 0);
  });
}

export function computeVisibleChapters({
  chapters,
  completedLevels,
  isLevelUnlocked,
}: VisibleChaptersParams): VisibleChaptersResult {
  if (chapters.length === 0) {
    return {
      visibleChapters: [],
      hiddenChaptersCount: 0,
      currentChapterNumber: 1,
      nextRevealChapterNumber: null,
    };
  }

  let highestActiveIndex = 0;
  for (let i = 0; i < chapters.length; i += 1) {
    const ch = chapters[i];
    if (ch && hasChapterProgress(ch, completedLevels, isLevelUnlocked)) {
      highestActiveIndex = i;
    }
  }

  const visibleCount = Math.min(chapters.length, highestActiveIndex + 2);
  const visibleChapters = chapters.slice(0, visibleCount);
  const hiddenChaptersCount = chapters.length - visibleChapters.length;
  const currentChapterNumber = chapters[highestActiveIndex]?.number ?? 1;
  const nextChapter = visibleChapters[visibleChapters.length - 1];

  return {
    visibleChapters,
    hiddenChaptersCount,
    currentChapterNumber,
    nextRevealChapterNumber: hiddenChaptersCount > 0 && nextChapter ? nextChapter.number : null,
  };
}
