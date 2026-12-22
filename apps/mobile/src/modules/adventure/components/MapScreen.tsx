import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { useMapScreenState } from '../hooks/useMapScreenState.js';
import { useMapWidgetTours } from '../hooks/useMapWidgetTours.js';
import { ComingSoonBanner } from './ComingSoonBanner/index.js';
import { MapActionOverlays } from './MapActionOverlays.js';
import { MapChaptersList } from './MapChaptersList.js';
import { MapCloudHorizon } from './MapCloudHorizon.js';
import { MapLeftWidgets } from './MapLeftWidgets.js';
import { MapSidebar } from './MapSidebar.js';
import { SequenceVisualOverlays } from './SequenceVisualOverlays.js';
import { isNativePlatform } from '../../../shared/platform/index.js';
import { PwaInstallBanner } from '../../../shared/pwa/index.js';
import {
  DomainMigrationBanner,
  PlayStoreMigrationBanner,
  StandaloneRecoveryCard,
} from '../../save-transfer/index.js';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';
import { RewardsStartupOverlays } from '../../rewards/index.js';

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
  pb: 'var(--map-content-padding-bottom, calc(var(--bottom-nav-actual-height, calc(var(--bottom-nav-height, 64px) + var(--safe-area-bottom, 0px) + 4px)) + 84px))',
  position: 'relative' as const,
  overflowX: 'hidden' as const,
};

function MapScreenOverlays({
  state,
}: {
  readonly state: ReturnType<typeof useMapScreenState>;
}): ReactNode {
  const hideFloats =
    Boolean(state.buildPhase.presentation) ||
    Boolean(state.stoneFillPhase.stoneFillState) ||
    state.discovery.mapDiscovery?.id === 'sanctuaryGhost';
  return (
    <>
      <MapActionOverlays
        isFarFromActive={state.scroll.isFarFromActive}
        hideFloatingActions={hideFloats}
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
        onOpenLounge={state.handleOpenLounge}
      />
      <SequenceVisualOverlays state={state} />
    </>
  );
}

function MapBanners({
  state,
}: {
  readonly state: ReturnType<typeof useMapScreenState>;
}): ReactNode {
  const show =
    Object.keys(state.adventure.completedLevels).length > 0 &&
    !isNativePlatform() &&
    !state.pwa.isStandalone &&
    !state.pwa.isBannerDismissed;
  return (
    <>
      {show && (
        <PwaInstallBanner
          onInstall={() => void state.pwa.promptInstall()}
          onDismiss={state.pwa.dismissBanner}
        />
      )}
      <StandaloneRecoveryCard boughtChapters={state.adventure.boughtChapters} />
      <DomainMigrationBanner />
      <PlayStoreMigrationBanner />
    </>
  );
}

function shouldHideMapCards(state: ReturnType<typeof useMapScreenState>): boolean {
  return (
    state.adventure.isObjectiveOpen ||
    Boolean(state.buildPhase.presentation) ||
    Boolean(state.stoneFillPhase.stoneFillState) ||
    state.discovery.mapDiscovery?.id === 'sanctuaryGhost'
  );
}

function isMapTourReady(state: ReturnType<typeof useMapScreenState>, hideCard: boolean): boolean {
  if (!state.isReady || hideCard || state.flightContext || state.motifContext) return false;
  if (state.discovery.mapDiscovery) return false;
  return Object.keys(state.adventure.completedLevels).length > 0;
}

function computeMapCardFlags(state: ReturnType<typeof useMapScreenState>) {
  const hideCard = shouldHideMapCards(state);
  const tourReady = isMapTourReady(state, hideCard);
  const firstChapter = state.adventure.chapters[0];
  const activeChapterId = state.adventure.activeLevel?.chapterId ?? firstChapter?.id ?? null;
  const activeChapter =
    state.adventure.chapters.find((c) => c.id === activeChapterId) ?? firstChapter;
  const activeChapterColorKey = activeChapter?.colorKey ?? activeChapterId;
  return { hideCard, tourReady, activeChapterId, activeChapterColorKey };
}

export function MapScreen(): ReactNode {
  useTrackScreen('map');
  const state = useMapScreenState();
  const { hideCard, tourReady, activeChapterId, activeChapterColorKey } =
    computeMapCardFlags(state);
  useMapWidgetTours(tourReady);
  if (!state.isReady) return <MapLoading />;

  return (
    <Box
      data-testid="adventure-map"
      sx={{ ...MAP_BOX_SX, background: state.backgroundGradient }}
      onClick={state.handleMapClick}
    >
      <MapBanners state={state} />
      <MapSidebar
        hidden={hideCard}
        activeChapterId={activeChapterId}
        activeChapterColorKey={activeChapterColorKey}
      />
      <MapLeftWidgets hidden={hideCard} />
      <MapChaptersList
        adventure={state.adventure}
        visibleChapters={state.chapterVisibility.visibleChapters}
        activeBuild={state.buildPhase.presentation}
        activeStoneFill={state.stoneFillPhase.stoneFillState}
      />
      <MapCloudHorizon
        hiddenChaptersCount={state.chapterVisibility.hiddenChaptersCount}
        nextRevealChapterNumber={state.chapterVisibility.nextRevealChapterNumber}
      />
      {state.adventure.isLastLevelCompleted && (
        <ComingSoonBanner onReplay={state.handleReplayMap} />
      )}
      <MapScreenOverlays state={state} />
      <RewardsStartupOverlays enabled={tourReady} />
    </Box>
  );
}
