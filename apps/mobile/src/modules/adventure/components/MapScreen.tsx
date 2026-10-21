import { useMemo, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useNavigate } from 'react-router';
import { useAdventure } from '../hooks/useAdventure.js';
import type { AdventureLevel, Chapter } from '../model/types.js';
import { buildChapterGradient, estimateChapterBandHeight } from '../services/chapterGradient.js';
import { ChapterSection } from './ChapterSection.js';
import { FloatingPlayButton } from './FloatingPlayButton.js';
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

function MapChaptersList({ adventure }: { readonly adventure: AdventureHookResult }): ReactNode {
  return (
    <>
      {adventure.chapters.map((chapter) => (
        <ChapterSection
          key={chapter.id}
          chapter={chapter}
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
      ))}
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

export function MapScreen(): ReactNode {
  const adventure = useAdventure();
  const navigate = useNavigate();
  const backgroundGradient = useChapterGradientStyle(adventure.chapters);

  const handleStartLevel = (level: AdventureLevel) => {
    adventure.setIsObjectiveOpen(false);
    void navigate(`/adventure/play/${level.id}`);
  };

  if (!adventure.isLoaded) return <MapLoading />;

  return (
    <Box
      data-testid="adventure-map"
      sx={{
        width: '100%',
        minHeight: '100vh',
        background: backgroundGradient,
        pb: 'calc(140px + env(safe-area-inset-bottom, 0px))',
        position: 'relative',
        overflowX: 'hidden',
      }}
    >
      <MapSidebar />
      <MapChaptersList adventure={adventure} />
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
