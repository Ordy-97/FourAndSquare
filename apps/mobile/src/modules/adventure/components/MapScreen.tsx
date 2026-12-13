import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { DailyChallengeMapCard } from '../../daily/index.js';
import { DiscoveryMapOverlay } from '../../discovery/index.js';
import { SanctuaryBuildOverlay } from '../../sanctuary/index.js';
import { useMapScreenState } from '../hooks/useMapScreenState.js';
import { ComingSoonBanner } from './ComingSoonBanner/index.js';
import { MapActionOverlays } from './MapActionOverlays.js';
import { MapChaptersList } from './MapChaptersList.js';
import { MapCloudHorizon } from './MapCloudHorizon.js';
import { MapSidebar } from './MapSidebar.js';
import { isNativePlatform } from '../../../shared/platform/index.js';
import { PwaInstallBanner } from '../../../shared/pwa/index.js';
import { hasPromptShownInSession } from '../../../shared/lib/sessionPromptArbiter.js';
import {
  DomainMigrationBanner,
  PlayStoreMigrationBanner,
  StandaloneRecoveryCard,
} from '../../save-transfer/index.js';
import { useTrackScreen } from '../../../hooks/useAnalytics.js';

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
  return (
    <>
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
        onOpenLounge={state.handleOpenLounge}
      />
      <SanctuaryBuildOverlay
        presentation={state.buildPhase.presentation}
        skipBubble={state.buildPhase.skipBubble}
        onSkip={state.buildPhase.handleSkip}
        onContinue={state.buildPhase.handleContinue}
        onViewSanctuary={state.buildPhase.handleViewSanctuary}
      />
      <DiscoveryMapOverlay
        discovery={state.discovery.mapDiscovery}
        onSkip={state.discovery.skip}
        onComplete={state.discovery.complete}
      />
    </>
  );
}

export function MapScreen(): ReactNode {
  useTrackScreen('map');
  const state = useMapScreenState();
  const blockedByDiscovery = hasPromptShownInSession('pwaInstall');
  const showBanner =
    !isNativePlatform() &&
    !state.pwa.isStandalone &&
    !state.pwa.isBannerDismissed &&
    !blockedByDiscovery;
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
      <StandaloneRecoveryCard boughtChapters={state.adventure.boughtChapters} />
      <DomainMigrationBanner />
      <PlayStoreMigrationBanner />
      <MapSidebar />
      <DailyChallengeMapCard hidden={state.adventure.isObjectiveOpen} />
      <MapChaptersList
        adventure={state.adventure}
        visibleChapters={state.chapterVisibility.visibleChapters}
        activeBuild={state.buildPhase.presentation}
      />
      <MapCloudHorizon
        hiddenChaptersCount={state.chapterVisibility.hiddenChaptersCount}
        nextRevealChapterNumber={state.chapterVisibility.nextRevealChapterNumber}
      />
      {state.adventure.isLastLevelCompleted && (
        <ComingSoonBanner onReplay={state.handleReplayMap} />
      )}
      <MapScreenOverlays state={state} />
    </Box>
  );
}
