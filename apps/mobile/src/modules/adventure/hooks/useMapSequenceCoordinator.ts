import { useEffect, useLayoutEffect, useRef } from 'react';
import { setMapAnimationActive } from '../../../shared/lib/overlaySlot.js';
import type { SequenceContext, SequencePhase } from '../model/sequenceTypes.js';
import type { AdventureLevel, Chapter } from '../model/types.js';
import { launchFlyingTokens } from '../services/flyingTokens.js';
import { anchorToPreviousLevel, scrollTargetIntoViewIfNeeded } from '../services/mapScrollUtils.js';
import { runMapReturnSequence } from '../services/mapReturnSequence.js';
import { resolveSanctuaryPostFlight } from '../services/sanctuaryFlightResolver.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';
import { runPawnAfterReturnScroll } from './pawnPhaseRunner.js';
import { useBuildPhase } from './useBuildPhase.js';
import { useMotifPhase, useStoneFillPhase } from './useStoneFillPhase.js';

interface MapCoordinatorParams {
  readonly chapters: readonly Chapter[];
  readonly allLevels: readonly AdventureLevel[];
  readonly isChapterUnlocked: (chapter: Chapter) => boolean;
  readonly openObjective: (level: AdventureLevel) => void;
  readonly isReady?: boolean;
}

type Dispatch = ReturnType<typeof useResultSequenceStore.getState>['dispatch'];
const ANIMATED_PHASES = new Set<SequencePhase>(['flight', 'motif', 'stoneFill', 'build', 'pawn']);

function useFlightPhase(
  isReady: boolean,
  phase: SequencePhase,
  fromLevel: number | undefined,
  dispatch: Dispatch,
) {
  useEffect(() => {
    if (!isReady || phase !== 'flight') return;
    const src = fromLevel
      ? document.querySelector(`[data-testid="level-node-${fromLevel}"]`)
      : null;
    if (src) scrollTargetIntoViewIfNeeded(src, false);
    return launchFlyingTokens({
      sourceElement: src,
      onLanded: () => dispatch({ type: 'TOKENS_LANDED' }),
      onComplete: () => dispatch({ type: 'FINISH_FLIGHT', ...resolveSanctuaryPostFlight(true) }),
    });
  }, [isReady, phase, fromLevel, dispatch]);
}

function usePawnPhase(
  params: MapCoordinatorParams,
  phase: SequencePhase,
  context: SequenceContext | null,
  dispatch: Dispatch,
) {
  useEffect(() => {
    if (!params.isReady) return;
    if (phase !== 'pawn' || !context?.toLevelNumber) {
      if (phase === 'pawn') dispatch({ type: 'FINISH_PAWN' });
      return;
    }
    return runPawnAfterReturnScroll(params.chapters, params.isChapterUnlocked, context, dispatch);
  }, [params, phase, context, dispatch]);
}

function useObjectivePhase(
  params: MapCoordinatorParams,
  phase: SequencePhase,
  context: SequenceContext | null,
  dispatch: Dispatch,
) {
  const handledIdRef = useRef<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelTourRef = useRef<(() => void) | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      cancelTourRef.current?.();
    },
    [],
  );
  useEffect(() => {
    if (!params.isReady || phase !== 'objective') return;
    if (!context?.toLevelNumber || !context.autoOpenNext) {
      dispatch({ type: 'OBJECTIVE_OPENED' });
      return;
    }
    const seqId = context.sequenceId || 'handled';
    if (handledIdRef.current === seqId) return;
    handledIdRef.current = seqId;
    cancelTourRef.current = runMapReturnSequence(
      params,
      context,
      () => dispatch({ type: 'OBJECTIVE_OPENED' }),
      timerRef,
    );
  }, [params, phase, context, dispatch]);
}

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
