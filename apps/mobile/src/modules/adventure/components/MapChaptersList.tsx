import type { ReactNode } from 'react';
import type { useAdventure } from '../hooks/useAdventure.js';
import type { Chapter } from '../model/types.js';
import { ChapterSection } from './ChapterSection.js';

export interface MapChaptersListProps {
  readonly adventure: ReturnType<typeof useAdventure>;
  readonly visibleChapters?: readonly Chapter[];
}

export function MapChaptersList({ adventure, visibleChapters }: MapChaptersListProps): ReactNode {
  const chaptersToRender = visibleChapters ?? adventure.chapters;

  return (
    <>
      {chaptersToRender.map((chapter, idx) => {
        const previousLevels = chaptersToRender.slice(0, idx).flatMap((c) => c.levels);
        const improvableLevels = previousLevels.length > 0 ? previousLevels : chapter.levels;

        return (
          <ChapterSection
            key={chapter.id}
            chapter={chapter}
            improvableLevels={improvableLevels}
            activeLevel={adventure.activeLevel}
            completedLevels={adventure.completedLevels}
            isChapterUnlocked={adventure.isChapterUnlocked(chapter)}
            isLevelUnlocked={adventure.isLevelUnlocked}
            totalStars={adventure.totalStars}
            coins={adventure.coins}
            onSelectLevel={adventure.openObjective}
            onBuyChapter={(chap) => {
              void adventure.buyChapter(chap);
            }}
          />
        );
      })}
    </>
  );
}
