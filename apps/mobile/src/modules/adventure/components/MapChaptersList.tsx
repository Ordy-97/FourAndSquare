import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useDiscoveryStore, type ActiveDiscovery } from '../../discovery/index.js';
import { useSanctuary, type ActiveBuildPresentation } from '../../sanctuary/index.js';
import type { useAdventure } from '../hooks/useAdventure.js';
import type { Chapter } from '../model/types.js';
import { ChapterSection } from './ChapterSection.js';

export interface MapChaptersListProps {
  readonly adventure: ReturnType<typeof useAdventure>;
  readonly visibleChapters?: readonly Chapter[];
  readonly activeBuild?: ActiveBuildPresentation | null;
}

function resolveChapterHighlight(
  activeDiscovery: ActiveDiscovery | null,
  chapter: Chapter,
  firstChapterId?: string,
): 'sanctuaryGhost' | 'firstStone' | null {
  if (!activeDiscovery) return null;
  if (activeDiscovery.id === 'sanctuaryGhost' && chapter.number === 1) return 'sanctuaryGhost';
  const targetCh = activeDiscovery.meta?.chapterId ?? firstChapterId;
  return activeDiscovery.id === 'firstStone' && targetCh === chapter.id ? 'firstStone' : null;
}

function hasChapterGaugeProgress(
  chProg?: {
    readonly builtTiers?: number;
    readonly stones?: number;
  },
  awaitingFirstStoneImpact?: boolean,
): boolean {
  if (awaitingFirstStoneImpact) return false;
  if (!isFeatureEnabled('discovery')) return true;
  return (chProg?.stones ?? 0) > 0 || (chProg?.builtTiers ?? 0) > 0;
}

function computeSanctuaryProps(params: {
  readonly chapter: Chapter;
  readonly activeBuild: ActiveBuildPresentation | null;
  readonly chProg?: { readonly builtTiers?: number; readonly stones?: number };
  readonly activeDiscovery: ActiveDiscovery | null;
  readonly isImpactReady: boolean;
  readonly firstChapterId?: string;
}) {
  const { chapter, activeBuild, chProg, activeDiscovery, isImpactReady, firstChapterId } = params;
  const isBuilding = activeBuild?.build.chapterId === chapter.id;
  const highlight = resolveChapterHighlight(activeDiscovery, chapter, firstChapterId);
  const showFirstStoneBurst = highlight === 'firstStone' && isImpactReady;
  return {
    sanctuaryBuiltTiers: isBuilding ? activeBuild.displayedTier : (chProg?.builtTiers ?? 0),
    sanctuaryIsRising: isBuilding ? activeBuild.isRising : false,
    sanctuaryShowBursts: (isBuilding ? activeBuild.showBursts : false) || showFirstStoneBurst,
    sanctuaryHasGaugeProgress: hasChapterGaugeProgress(
      chProg,
      highlight === 'firstStone' && !isImpactReady,
    ),
    sanctuaryDiscoveryHighlight: highlight,
  };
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
