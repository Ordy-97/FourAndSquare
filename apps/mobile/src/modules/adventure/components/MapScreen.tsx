import { useMemo, useCallback, type ReactNode } from 'react';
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
import { clearMapStoredScroll } from '../services/mapScrollUtils.js';
import { ComingSoonBanner } from './ComingSoonBanner/index.js';
import { MapActionOverlays } from './MapActionOverlays.js';
import { MapChaptersList } from './MapChaptersList.js';
import { MapSidebar } from './MapSidebar.js';
import { PwaInstallBanner, usePwaInstall } from '../../../shared/pwa/index.js';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';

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

function MapLoading(): ReactNode {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
      <CircularProgress size={32} />
    </Box>
  );
}

const MAP_BOX_SX = {
  width: '100%',
  minHeight: '100dvh',
  pb: 'var(--map-content-padding-bottom, calc(var(--bottom-nav-actual-height, calc(var(--bottom-nav-height, 64px) + env(safe-area-inset-bottom, 0px) + 4px)) + 84px))',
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

function useMapScreenState() {
  const adventure = useAdventure();
  const firstLaunchChecked = useFirstLaunchRedirect(adventure.isLoaded, adventure.completedLevels);
  const isReady = adventure.isLoaded && firstLaunchChecked;
  const { handleMapClick } = useMapCoordinator(adventure, isReady);
  const backgroundGradient = useChapterGradientStyle(adventure.chapters);
  const handleStartLevel = useStartLevelHandler(adventure);
  const isSequenceActive = useResultSequenceStore((s) => s.phase !== 'idle' && s.phase !== 'done');
  const scroll = useMapScrollPersistence(isReady, adventure.activeLevel, isSequenceActive);
  const pwa = usePwaInstall();
  const handleReplayMap = useCallback(() => {
    clearMapStoredScroll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  return {
    adventure,
    isReady,
    handleMapClick,
    backgroundGradient,
    handleStartLevel,
    handleReplayMap,
    scroll,
    pwa,
  };
}

export function MapScreen(): ReactNode {
  useTrackScreen('map');
  const state = useMapScreenState();
  const showBanner = !state.pwa.isStandalone && !state.pwa.isBannerDismissed;

  if (!state.isReady) return <MapLoading />;

  return (
    <Box
      data-testid="adventure-map"
      sx={{ ...MAP_BOX_SX, background: state.backgroundGradient }}
      onClick={state.handleMapClick}
    >
      {showBanner && (
        <PwaInstallBanner
          onInstall={() => void state.pwa.promptInstall()}
          onDismiss={state.pwa.dismissBanner}
        />
      )}
      <MapSidebar />
      <MapChaptersList adventure={state.adventure} />
      {state.adventure.isLastLevelCompleted && (
        <ComingSoonBanner onReplay={state.handleReplayMap} />
      )}
      <MapActionOverlays
        isFarFromActive={state.scroll.isFarFromActive}
        direction={state.scroll.direction}
        onScrollToActive={state.scroll.scrollToActiveLevel}
        activeLevel={state.adventure.activeLevel}
        selectedLevel={state.adventure.selectedLevel}
        isLastLevelCompleted={state.adventure.isLastLevelCompleted}
        isObjectiveOpen={state.adventure.isObjectiveOpen}
        lives={state.adventure.lives}
        onOpenObjective={state.adventure.openObjective}
        onCloseObjective={() => state.adventure.setIsObjectiveOpen(false)}
        onStartLevel={state.handleStartLevel}
      />
    </Box>
  );
}
