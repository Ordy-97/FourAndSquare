import { useEffect, useMemo, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useNavigate } from 'react-router';
import { useAdventure } from '../hooks/useAdventure.js';
import { useMapScrollPersistence } from '../hooks/useMapScrollPersistence.js';
import { usePawnAnimation } from '../hooks/usePawnAnimation.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';
import type { AdventureLevel, Chapter } from '../model/types.js';
import { buildChapterGradient, estimateChapterBandHeight } from '../services/chapterGradient.js';
import { loadTutorialData, markFirstLaunchDone } from '../storage/tutorialStorage.js';
import { ChapterSection } from './ChapterSection.js';
import { FloatingPlayButton } from './FloatingPlayButton.js';
import { MapAnchorFab } from './MapAnchorFab.js';
import { MapSidebar } from './MapSidebar.js';
import { ObjectiveDialog } from './ObjectiveDialog.js';

type AdventureHookResult = ReturnType<typeof useAdventure>;

function useChapterGradientStyle(chapters: readonly Chapter[]): string {
  const bandHeights = useMemo(
    () =>
      chapters.map((ch, idx) =>
        estimateChapterBandHeight(ch.levels.length, idx > 0 || ch.unlockRequirement !== null),
      ),
    [chapters],
  );

  return useMemo(() => buildChapterGradient(chapters, bandHeights), [chapters, bandHeights]);
}

function useFirstLaunchRedirect(
  isLoaded: boolean,
  completedLevels: Record<string, unknown>,
): boolean {
  const navigate = useNavigate();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;
    void loadTutorialData().then((tutorialData) => {
      const hasNoProgression = Object.keys(completedLevels).length === 0;
      if (!tutorialData.firstLaunchDone && hasNoProgression) {
        void markFirstLaunchDone();
        void navigate('/adventure/play/level-1', { replace: true });
      } else {
        setChecked(true);
      }
    });
  }, [isLoaded, completedLevels, navigate]);

  return checked;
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

export function MapScreen(): ReactNode {
  usePawnAnimation();
  const sequence = useResultSequenceStore();
  const adventure = useAdventure();
  const backgroundGradient = useChapterGradientStyle(adventure.chapters);
  const firstLaunchChecked = useFirstLaunchRedirect(adventure.isLoaded, adventure.completedLevels);
  const handleStartLevel = useStartLevelHandler(adventure);

  const isReady = adventure.isLoaded && firstLaunchChecked;
  const scroll = useMapScrollPersistence(isReady, adventure.activeLevel);

  if (!isReady) return <MapLoading />;

  return (
    <Box
      data-testid="adventure-map"
      sx={{ ...MAP_BOX_SX, background: backgroundGradient }}
      onClick={() => {
        if (sequence.phase === 'pawn') sequence.skip();
      }}
    >
      <MapSidebar />
      <MapChaptersList adventure={adventure} />
      <MapAnchorFab visible={scroll.isFarFromActive} onClick={scroll.scrollToActiveLevel} />
      <FloatingPlayButton
        level={adventure.activeLevel}
        onClick={() => {
          if (adventure.activeLevel) adventure.openObjective(adventure.activeLevel);
        }}
      />
      <ObjectiveDialog
        level={adventure.selectedLevel}
        open={adventure.isObjectiveOpen}
        onClose={() => adventure.setIsObjectiveOpen(false)}
        onStart={handleStartLevel}
      />
    </Box>
  );
}
