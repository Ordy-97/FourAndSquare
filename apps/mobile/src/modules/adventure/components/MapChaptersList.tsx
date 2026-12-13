import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { useSanctuary, type ActiveBuildPresentation } from '../../sanctuary/index.js';
import type { useAdventure } from '../hooks/useAdventure.js';
import type { Chapter } from '../model/types.js';
import { ChapterSection } from './ChapterSection.js';

export interface MapChaptersListProps {
  readonly adventure: ReturnType<typeof useAdventure>;
  readonly visibleChapters?: readonly Chapter[];
  readonly activeBuild?: ActiveBuildPresentation | null;
}

export function MapChaptersList({
  adventure,
  visibleChapters,
  activeBuild = null,
}: MapChaptersListProps): ReactNode {
  const navigate = useNavigate();
  const { progress } = useSanctuary();
  const chaptersToRender = visibleChapters ?? adventure.chapters;

  return (
    <>
      {chaptersToRender.map((chapter, idx) => {
        const previousLevels = chaptersToRender.slice(0, idx).flatMap((c) => c.levels);
        const improvableLevels = previousLevels.length > 0 ? previousLevels : chapter.levels;
        const isBuildingThis = activeBuild?.build.chapterId === chapter.id;
        const storedTiers = progress[chapter.id]?.builtTiers ?? 0;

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
            sanctuaryBuiltTiers={isBuildingThis ? activeBuild.displayedTier : storedTiers}
            sanctuaryIsRising={isBuildingThis ? activeBuild.isRising : false}
            sanctuaryShowBursts={isBuildingThis ? activeBuild.showBursts : false}
            onOpenSanctuary={(id) => void navigate(`/sanctuary/${id}`)}
          />
        );
      })}
    </>
  );
}
