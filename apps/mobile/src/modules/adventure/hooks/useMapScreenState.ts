import { useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { usePwaInstall } from '../../../shared/pwa/index.js';
import { SANCTUARY_ZONE_HEIGHT } from '../../sanctuary/index.js';
import { DEFAULT_NODE_STEP_Y_PX } from '../services/chapterGradient.js';
import { useAdventure } from './useAdventure.js';
import { useMapDiscoveryCoordinator } from './useMapDiscoveryCoordinator.js';
import { useMapScrollPersistence } from './useMapScrollPersistence.js';
import { useMapSequenceCoordinator } from './useMapSequenceCoordinator.js';
import { useFirstLaunchRedirect } from './useFirstLaunchRedirect.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';
import type { AdventureLevel, Chapter } from '../model/types.js';
import {
  buildChapterGradient,
  DEFAULT_TRANSITION_ZONE_PX,
  estimateChapterBandHeight,
  estimateLastLevelOffsetY,
} from '../services/chapterGradient.js';
import { clearMapStoredScroll } from '../services/mapScrollUtils.js';
import { useSyncSanctuaryContext } from '../services/sanctuaryBridge.js';
import { computeVisibleChapters } from '../services/visibleChapters.js';

type AdventureHookResult = ReturnType<typeof useAdventure>;

function useChapterGradientStyle(chapters: readonly Chapter[]): string {
  return useMemo(() => {
    const sanctuaryHeight = isFeatureEnabled('sanctuaries') ? SANCTUARY_ZONE_HEIGHT : 0;
    const bandHeights = chapters.map((ch, idx) =>
      estimateChapterBandHeight(
        ch.levels.length,
        idx > 0 || ch.unlockRequirement !== null,
        DEFAULT_NODE_STEP_Y_PX,
        sanctuaryHeight,
      ),
    );
    const lastOffsets = chapters.map((ch, idx) =>
      estimateLastLevelOffsetY(ch.levels.length, idx > 0 || ch.unlockRequirement !== null),
    );
    return buildChapterGradient(chapters, bandHeights, DEFAULT_TRANSITION_ZONE_PX, lastOffsets);
  }, [chapters]);
}

function useStartLevelHandler(adventure: AdventureHookResult) {
  const navigate = useNavigate();
  const handleStartLevel = (level: AdventureLevel) => {
    if (level.consumesLife && adventure.lives <= 0) return;
    adventure.setIsObjectiveOpen(false);
    void navigate(`/adventure/play/${level.id}`);
  };
  const handleOpenLounge = () => {
    adventure.setIsObjectiveOpen(false);
    void navigate('/lounge');
  };
  return { handleStartLevel, handleOpenLounge };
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

function useVisibleChapterStyle(adventure: AdventureHookResult) {
  const chapterVisibility = useMemo(
    () =>
      computeVisibleChapters({
        chapters: adventure.chapters,
        completedLevels: adventure.completedLevels,
        isLevelUnlocked: adventure.isLevelUnlocked,
      }),
    [adventure.chapters, adventure.completedLevels, adventure.isLevelUnlocked],
  );
  const backgroundGradient = useChapterGradientStyle(chapterVisibility.visibleChapters);
  return { chapterVisibility, backgroundGradient };
}

function useMapLifecycle(adventure: AdventureHookResult) {
  const firstLaunchChecked = useFirstLaunchRedirect(adventure.isLoaded, adventure.completedLevels);
  const isReady = adventure.isLoaded && firstLaunchChecked;
  useSyncSanctuaryContext(
    adventure.chapters,
    adventure.boughtChapters,
    adventure.completedLevels,
    isReady,
  );
  const discovery = useMapDiscoveryCoordinator({
    isReady,
    chapters: adventure.chapters,
    allLevels: adventure.allLevels,
    activeLevel: adventure.activeLevel,
    completedLevels: adventure.completedLevels,
  });
  return { isReady, discovery };
}

export function useMapScreenState() {
  const adventure = useAdventure();
  const { isReady, discovery } = useMapLifecycle(adventure);
  const seq = useMapCoordinator(adventure, isReady);
  const { chapterVisibility, backgroundGradient } = useVisibleChapterStyle(adventure);
  const { handleStartLevel, handleOpenLounge } = useStartLevelHandler(adventure);
  const isSeq = useResultSequenceStore((s) => s.phase !== 'idle' && s.phase !== 'done');
  const scroll = useMapScrollPersistence(
    isReady,
    adventure.activeLevel,
    isSeq || Boolean(discovery.mapDiscovery),
  );
  const pwa = usePwaInstall();
  const handleReplayMap = useCallback(() => {
    clearMapStoredScroll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  return {
    adventure,
    isReady,
    handleMapClick: seq.handleMapClick,
    buildPhase: seq.buildPhase,
    stoneFillPhase: seq.stoneFillPhase,
    flightContext: seq.flightContext,
    motifContext: seq.motifContext,
    isFlightBuildActive: seq.isFlightBuildActive,
    discovery,
    chapterVisibility,
    backgroundGradient,
    handleStartLevel,
    handleOpenLounge,
    handleReplayMap,
    scroll,
    pwa,
  };
}
