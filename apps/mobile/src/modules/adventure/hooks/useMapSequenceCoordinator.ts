import { useEffect, useLayoutEffect, useRef } from 'react';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { setMapAnimationActive } from '../../../shared/lib/overlaySlot.js';
import { isReducedMotionPreferred } from '../../board/index.js';
import { useSanctuaryStore } from '../../sanctuary/index.js';
import { SEQUENCE_DURATIONS } from '../config/sequenceConfig.js';
import type { SequenceContext } from '../model/sequenceTypes.js';
import type { AdventureLevel, Chapter } from '../model/types.js';
import { animatePawnMovement } from '../services/animatePawnMovement.js';
import { launchFlyingTokens } from '../services/flyingTokens.js';
import {
  anchorToPreviousLevel,
  resolvePawnDest,
  scrollTargetIntoViewIfNeeded,
  scrollToTarget,
} from '../services/mapScrollUtils.js';
import { runMapReturnSequence } from '../services/mapReturnSequence.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';
import { useBuildPhase } from './useBuildPhase.js';

interface MapCoordinatorParams {
  readonly chapters: readonly Chapter[];
  readonly allLevels: readonly AdventureLevel[];
  readonly isChapterUnlocked: (chapter: Chapter) => boolean;
  readonly openObjective: (level: AdventureLevel) => void;
  readonly isReady?: boolean;
}

type Dispatch = ReturnType<typeof useResultSequenceStore.getState>['dispatch'];

function useFlightPhase(
  isReady: boolean,
  phase: string,
  context: SequenceContext | null,
  dispatch: Dispatch,
) {
  const fromLevel = context?.fromLevelNumber;
  const stonesGained = context?.stonesGained;
  const chapterId = context?.build?.chapterId ?? context?.chapterId;
  useEffect(() => {
    if (!isReady || phase !== 'flight') return;
    const src = fromLevel
      ? document.querySelector(`[data-testid="level-node-${fromLevel}"]`)
      : null;
    if (src) scrollTargetIntoViewIfNeeded(src, false);
    return launchFlyingTokens({
      sourceElement: src,
      stonesGained,
      chapterId,
      onLanded: () => dispatch({ type: 'TOKENS_LANDED' }),
      onComplete: () =>
        dispatch({
          type: 'FINISH_FLIGHT',
          build: isFeatureEnabled('sanctuaries')
            ? useSanctuaryStore.getState().pendingBuilds[0]
            : undefined,
        }),
    });
  }, [isReady, phase, fromLevel, stonesGained, chapterId, dispatch]);
}

function scrollPawnDestination(
  params: MapCoordinatorParams,
  toLevel: number,
  fromLevel?: number,
): boolean {
  anchorToPreviousLevel(fromLevel);
  const chapter = params.chapters.find((c) => c.levels.some((l) => l.number === toLevel));
  const isLocked = Boolean(chapter && !params.isChapterUnlocked(chapter));
  const dest = resolvePawnDest(chapter?.number, isLocked, toLevel);
  if (!isLocked) scrollToTarget(dest, true);
  else scrollTargetIntoViewIfNeeded(dest, true);
  return isLocked;
}

function usePawnPhase(
  params: MapCoordinatorParams,
  phase: string,
  context: SequenceContext | null,
  dispatch: Dispatch,
) {
  useEffect(() => {
    if (!params.isReady) return;
    if (phase !== 'pawn' || !context?.toLevelNumber) {
      if (phase === 'pawn') dispatch({ type: 'FINISH_PAWN' });
      return;
    }
    const isLocked = scrollPawnDestination(params, context.toLevelNumber, context.fromLevelNumber);
    if (context.advancePawn === false) {
      const delay = isReducedMotionPreferred() ? 0 : SEQUENCE_DURATIONS.pawnSettleDelayMs;
      const timer = setTimeout(() => dispatch({ type: 'FINISH_PAWN' }), delay);
      return () => clearTimeout(timer);
    }
    return animatePawnMovement({
      fromLevel: context.fromLevelNumber,
      toLevel: context.toLevelNumber,
      chapterUnlocked: !isLocked,
      onComplete: () => dispatch({ type: 'FINISH_PAWN' }),
    });
  }, [params, phase, context, dispatch]);
}

function useObjectivePhase(
  params: MapCoordinatorParams,
  phase: string,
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
      cancelTourRef.current = null;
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

export function useMapSequenceCoordinator(params: MapCoordinatorParams) {
  const phase = useResultSequenceStore((s) => s.phase);
  const context = useResultSequenceStore((s) => s.context);
  const dispatch = useResultSequenceStore((s) => s.dispatch);
  const skip = useResultSequenceStore((s) => s.skip);
  const isReady = params.isReady ?? true;
  const isAnimating = isReady && (phase === 'flight' || phase === 'build' || phase === 'pawn');
  const buildPhase = useBuildPhase({
    isReady,
    phase,
    context,
    chapters: params.chapters,
    dispatch,
  });

  useLayoutEffect(() => {
    if (isAnimating && context?.fromLevelNumber) anchorToPreviousLevel(context.fromLevelNumber);
  }, [isAnimating, context?.fromLevelNumber]);
  useEffect(() => {
    setMapAnimationActive(isAnimating);
    return () => setMapAnimationActive(false);
  }, [isAnimating]);

  useFlightPhase(isReady, phase, context, dispatch);
  usePawnPhase(params, phase, context, dispatch);
  useObjectivePhase(params, phase, context, dispatch);

  return {
    phase,
    isFlightBuildActive: isReady && phase === 'flight' && Boolean(context?.build),
    buildPhase,
    handleMapClick: () => {
      if (phase === 'flight' || phase === 'pawn') skip();
    },
  };
}
