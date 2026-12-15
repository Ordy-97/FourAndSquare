import type { ReactNode } from 'react';
import { DiscoveryMapOverlay } from '../../discovery/index.js';
import { SanctuaryBuildOverlay, SanctuaryFlyingStones } from '../../sanctuary/index.js';
import type { useMapScreenState } from '../hooks/useMapScreenState.js';
import { resolveSanctuaryPostFlight } from '../services/sanctuaryFlightResolver.js';
import { SanctuaryStoneFillOverlay } from './SanctuaryStoneFillOverlay.js';
import { SequenceMotifFlight } from './SequenceMotifFlight.js';

function FlightStoneReveal({
  flightContext,
}: {
  readonly flightContext: ReturnType<typeof useMapScreenState>['flightContext'];
}): ReactNode {
  if (!flightContext) return null;
  const postFlight = resolveSanctuaryPostFlight(false);
  const source = postFlight.build ?? postFlight.stoneFill;
  if (!source || source.stonesGained <= 0) return null;
  return (
    <SanctuaryFlyingStones
      chapterId={source.chapterId}
      count={source.stonesGained}
      fromLevelNumber={flightContext.fromLevelNumber}
      holdOnly
    />
  );
}

export function SequenceVisualOverlays({
  state,
}: {
  readonly state: ReturnType<typeof useMapScreenState>;
}): ReactNode {
  return (
    <>
      <FlightStoneReveal flightContext={state.flightContext} />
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
