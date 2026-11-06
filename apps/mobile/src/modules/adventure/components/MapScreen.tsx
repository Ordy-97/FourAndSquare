import { useMemo, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useNavigate } from 'react-router';
import { useAdventure } from '../hooks/useAdventure.js';
import { useMapScrollPersistence } from '../hooks/useMapScrollPersistence.js';
import { useMapSequenceCoordinator } from '../hooks/useMapSequenceCoordinator.js';
import { useFirstLaunchRedirect } from '../hooks/useFirstLaunchRedirect.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';
import type { AdventureLevel, Chapter } from '../model/types.js';
import {
  buildChapterGradient,
  DEFAULT_TRANSITION_ZONE_PX,
  estimateChapterBandHeight,
  estimateLastLevelOffsetY,
} from '../services/chapterGradient.js';
import { ChapterSection } from './ChapterSection.js';
import { FloatingPlayButton } from './FloatingPlayButton.js';
import { MapAnchorFab } from './MapAnchorFab.js';
import { MapSidebar } from './MapSidebar.js';
import { ObjectiveDialog } from './ObjectiveDialog.js';

type AdventureHookResult = ReturnType<typeof useAdventure>;

function useChapterGradientStyle(chapters: readonly Chapter[]): string {
  return useMemo(() => {
    const bandHeights = chapters.map((ch, idx) =>
      estimateChapterBandHeight(ch.levels.length, idx > 0 || ch.unlockRequirement !== null),
    );
    const lastOffsets = chapters.map((ch, idx) =>
      estimateLastLevelOffsetY(ch.levels.length, idx > 0 || ch.unlockRequirement !== null),
    );
    return buildChapterGradient(chapters, bandHeights, DEFAULT_TRANSITION_ZONE_PX, lastOffsets);
  }, [chapters]);
}

function MapChaptersList({ adventure }: { readonly adventure: AdventureHookResult }): ReactNode {
  return (
    <>
      {adventure.chapters.map((chapter, idx) => {
        const previousLevels = adventure.chapters.slice(0, idx).flatMap((c) => c.levels);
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

function MapLoading(): ReactNode {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <CircularProgress size={32} />
    </Box>
  );
}

const MAP_BOX_SX = {
  width: '100%',
  minHeight: '100vh',
  pb: 'calc(140px + env(safe-area-inset-bottom, 0px))',
  position: 'relative' as const,
  overflowX: 'hidden' as const,
};

function useStartLevelHandler(adventure: ReturnType<typeof useAdventure>) {
  const navigate = useNavigate();
  return (level: AdventureLevel) => {
    if (level.consumesLife && adventure.lives <= 0) return;
    adventure.setIsObjectiveOpen(false);
    void navigate(`/adventure/play/${level.id}`);
  };
}

function useMapCoordinator(adventure: AdventureHookResult, isReady: boolean) {
  const coordinatorParams = useMemo(
    () => ({
      chapters: adventure.chapters,
      allLevels: adventure.allLevels,
      isChapterUnlocked: adventure.isChapterUnlocked,
      openObjective: adventure.openObjective,
      isReady,
    }),
    [
      adventure.chapters,
      adventure.allLevels,
      adventure.isChapterUnlocked,
      adventure.openObjective,
      isReady,
    ],
  );
  return useMapSequenceCoordinator(coordinatorParams);
}

export function MapScreen(): ReactNode {
  const adventure = useAdventure();
  const firstLaunchChecked = useFirstLaunchRedirect(adventure.isLoaded, adventure.completedLevels);
  const isReady = adventure.isLoaded && firstLaunchChecked;
  const { handleMapClick } = useMapCoordinator(adventure, isReady);
  const backgroundGradient = useChapterGradientStyle(adventure.chapters);
  const handleStartLevel = useStartLevelHandler(adventure);
  const isSequenceActive = useResultSequenceStore((s) => s.phase !== 'idle' && s.phase !== 'done');
  const scroll = useMapScrollPersistence(isReady, adventure.activeLevel, isSequenceActive);

  if (!isReady) return <MapLoading />;

  return (
    <Box
      data-testid="adventure-map"
      sx={{ ...MAP_BOX_SX, background: backgroundGradient }}
      onClick={handleMapClick}
    >
      <MapSidebar />
      <MapChaptersList adventure={adventure} />
      <MapAnchorFab
        visible={scroll.isFarFromActive}
        direction={scroll.direction}
        onClick={scroll.scrollToActiveLevel}
      />
      <FloatingPlayButton
        level={adventure.activeLevel}
        onClick={() => {
          if (adventure.activeLevel) adventure.openObjective(adventure.activeLevel);
        }}
      />
      <ObjectiveDialog
        level={adventure.selectedLevel}
        open={adventure.isObjectiveOpen}
        lives={adventure.lives}
        onClose={() => adventure.setIsObjectiveOpen(false)}
        onStart={handleStartLevel}
      />
    </Box>
  );
}
