import type { ReactNode } from 'react';
import { DiscoveryMapOverlay } from '../../discovery/index.js';
import { SanctuaryBuildOverlay } from '../../sanctuary/index.js';
import type { useMapScreenState } from '../hooks/useMapScreenState.js';
import { SanctuaryStoneFillOverlay } from './SanctuaryStoneFillOverlay.js';
import { SequenceMotifFlight } from './SequenceMotifFlight.js';

export function SequenceVisualOverlays({
  state,
}: {
  readonly state: ReturnType<typeof useMapScreenState>;
}): ReactNode {
  return (
    <>
      <SequenceMotifFlight
        active={Boolean(state.motifContext)}
        motifId={state.motifContext?.earnedMotifId}
        fromLevel={state.motifContext?.fromLevelNumber}
      />
      <SanctuaryStoneFillOverlay
        stoneFillState={state.stoneFillPhase.stoneFillState}
        reserveNotice={state.stoneFillPhase.reserveNotice}
        onStonesLaunch={state.stoneFillPhase.handleStoneLaunch}
        onStoneLand={state.stoneFillPhase.handleStoneLand}
        onStonesComplete={state.stoneFillPhase.handleStonesComplete}
      />
      <SanctuaryBuildOverlay
        presentation={state.buildPhase.presentation}
        isFlightBuildActive={state.isFlightBuildActive}
        skipBubble={state.buildPhase.skipBubble}
        onSkip={state.buildPhase.handleSkip}
        onContinue={state.buildPhase.handleContinue}
        onViewSanctuary={state.buildPhase.handleViewSanctuary}
        onStonesLaunch={state.buildPhase.handleStonesLaunch}
        onStoneLand={state.buildPhase.handleStoneLand}
        onStonesComplete={state.buildPhase.handleStonesComplete}
      />
      <DiscoveryMapOverlay
        discovery={state.discovery.mapDiscovery}
        onSkip={state.discovery.skip}
        onComplete={state.discovery.complete}
      />
    </>
  );
}
