import { useEffect, useLayoutEffect } from 'react';
import { setMapAnimationActive } from '../../../shared/lib/overlaySlot.js';
import type { SequenceContext, SequencePhase } from '../model/sequenceTypes.js';
import { anchorToPreviousLevel } from '../services/mapScrollUtils.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';
import { useBuildPhase } from './useBuildPhase.js';
import {
  useFlightPhase,
  useObjectivePhase,
  usePawnPhase,
  type MapCoordinatorParams,
} from './useMapPhaseRunners.js';
import { useMotifPhase, useStoneFillPhase } from './useStoneFillPhase.js';

const ANIMATED_PHASES = new Set<SequencePhase>(['flight', 'motif', 'stoneFill', 'build', 'pawn']);

function useAnchorAndActiveEffects(
  isReady: boolean,
  phase: SequencePhase,
  fromLevel: number | undefined,
  isAnimating: boolean,
) {
  useLayoutEffect(() => {
    const anchor =
      phase === 'flight' || phase === 'motif' || phase === 'build' || phase === 'stoneFill';
    if (isReady && anchor && fromLevel) anchorToPreviousLevel(fromLevel);
  }, [isReady, phase, fromLevel]);
  useEffect(() => {
    setMapAnimationActive(isAnimating);
    return () => setMapAnimationActive(false);
  }, [isAnimating]);
}

function createMapClickHandler(phase: SequencePhase, skipBuild: () => void, skip: () => void) {
  return () => {
    if (phase === 'build') skipBuild();
    else if (ANIMATED_PHASES.has(phase)) skip();
  };
}

function buildPhaseContexts(
  isReady: boolean,
  phase: SequencePhase,
  context: SequenceContext | null,
) {
  const isFlight = isReady && phase === 'flight';
  return {
    flightContext: isFlight ? context : null,
    motifContext: phase === 'motif' ? context : null,
    isFlightBuildActive: isFlight && Boolean(context?.build),
  };
}

export function useMapSequenceCoordinator(params: MapCoordinatorParams) {
  const phase = useResultSequenceStore((s) => s.phase);
  const context = useResultSequenceStore((s) => s.context);
  const dispatch = useResultSequenceStore((s) => s.dispatch);
  const skip = useResultSequenceStore((s) => s.skip);
  const isReady = params.isReady ?? true;
  const buildPhase = useBuildPhase({
    isReady,
    phase,
    context,
    chapters: params.chapters,
    dispatch,
  });
  const stoneFillPhase = useStoneFillPhase(isReady, phase, context, dispatch);

  useAnchorAndActiveEffects(
    isReady,
    phase,
    context?.fromLevelNumber,
    isReady && ANIMATED_PHASES.has(phase),
  );
  useFlightPhase(isReady, phase, context?.fromLevelNumber, dispatch);
  useMotifPhase(isReady, phase, dispatch);
  usePawnPhase(params, phase, context, dispatch);
  useObjectivePhase(params, phase, context, dispatch);

  return {
    phase,
    ...buildPhaseContexts(isReady, phase, context),
    stoneFillPhase,
    buildPhase,
    handleMapClick: createMapClickHandler(phase, buildPhase.handleSkip, skip),
  };
}
