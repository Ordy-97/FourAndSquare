import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { useDiscoveryStore } from '../../discovery/index.js';
import { useSanctuary, type ActiveBuildPresentation } from '../../sanctuary/index.js';
import type { useAdventure } from '../hooks/useAdventure.js';
import type { ActiveStoneFillState } from '../hooks/useStoneFillPhase.js';
import type { Chapter } from '../model/types.js';
import { ChapterSection } from './ChapterSection.js';
import { computeSanctuaryProps } from './mapChapterSanctuaryProps.js';

export interface MapChaptersListProps {
  readonly adventure: ReturnType<typeof useAdventure>;
  readonly visibleChapters?: readonly Chapter[];
  readonly activeBuild?: ActiveBuildPresentation | null;
  readonly activeStoneFill?: ActiveStoneFillState | null;
}

function renderChapterItem(params: {
  readonly chapter: Chapter;
  readonly improvableLevels: readonly Chapter['levels'][number][];
  readonly adventure: ReturnType<typeof useAdventure>;
  readonly sanctuaryProps: ReturnType<typeof computeSanctuaryProps>;
  readonly onOpenSanctuary: (id: string) => void;
}): ReactNode {
  const { chapter, improvableLevels, adventure, sanctuaryProps, onOpenSanctuary } = params;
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
      {...sanctuaryProps}
      onOpenSanctuary={onOpenSanctuary}
    />
  );
}

export function MapChaptersList({
  adventure,
  visibleChapters,
  activeBuild = null,
  activeStoneFill = null,
}: MapChaptersListProps): ReactNode {
  const navigate = useNavigate();
  const { progress } = useSanctuary();
  const activeDiscovery = useDiscoveryStore((s) => s.activeDiscovery);
  const isImpactReady = useDiscoveryStore((s) => s.isImpactReady);
  const chaptersToRender = visibleChapters ?? adventure.chapters;

  return (
    <>
      {chaptersToRender.map((chapter, idx) => {
        const previousLevels = chaptersToRender.slice(0, idx).flatMap((c) => c.levels);
        const improvableLevels = previousLevels.length > 0 ? previousLevels : chapter.levels;
        const sanctuaryProps = computeSanctuaryProps({
          chapter,
          activeBuild,
          activeStoneFill,
          chProg: progress[chapter.id],
          activeDiscovery,
          isImpactReady,
          firstChapterId: chaptersToRender[0]?.id,
        });
        return renderChapterItem({
          chapter,
          improvableLevels,
          adventure,
          sanctuaryProps,
          onOpenSanctuary: (id) => void navigate(`/sanctuary/${id}`),
        });
      })}
    </>
  );
}
