import { useEffect, useRef } from 'react';
import { isReducedMotionPreferred } from '../../board/index.js';
import { SHOP_UNLOCK_LEVEL } from '../../economy/index.js';
import { SEQUENCE_DURATIONS } from '../config/sequenceConfig.js';
import type { SequenceContext } from '../model/sequenceTypes.js';
import type { AdventureLevel, Chapter } from '../model/types.js';
import { animatePawnMovement } from '../services/animatePawnMovement.js';
import { launchFlyingTokens } from '../services/flyingTokens.js';
import {
  executeObjectivePhase,
  resolvePawnDest,
  scrollTargetIntoViewIfNeeded,
} from '../services/mapScrollUtils.js';
import { maybeRunShopUnlockTour } from '../services/shopUnlockTourRunner.js';
import { scrollToLevelElement } from './useScrollToLevel.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';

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
  fromLevel: number | undefined,
  dispatch: Dispatch,
) {
  useEffect(() => {
    if (!isReady || phase !== 'flight') return;
    const src = fromLevel
      ? document.querySelector(`[data-testid="level-node-${fromLevel}"]`)
      : null;
    if (src) {
      scrollTargetIntoViewIfNeeded(src, false);
    }
    return launchFlyingTokens({
      sourceElement: src,
      onLanded: () => dispatch({ type: 'TOKENS_LANDED' }),
      onComplete: () => dispatch({ type: 'FINISH_FLIGHT' }),
    });
  }, [isReady, phase, fromLevel, dispatch]);
}

function scrollPawnDestination(params: MapCoordinatorParams, toLevel: number): boolean {
  const chapter = params.chapters.find((c) => c.levels.some((l) => l.number === toLevel));
  const isLocked = Boolean(chapter && !params.isChapterUnlocked(chapter));
  const dest = resolvePawnDest(chapter?.number, isLocked, toLevel);
  if (!isLocked) {
    scrollToLevelElement(`level-${toLevel}`);
  } else {
    scrollTargetIntoViewIfNeeded(dest, true);
  }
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
    if (phase !== 'pawn' || !context || !context.toLevelNumber) {
      if (phase === 'pawn') dispatch({ type: 'FINISH_PAWN' });
      return;
    }
    const toLevel = context.toLevelNumber;
    const isLocked = scrollPawnDestination(params, toLevel);

    if (context.advancePawn === false) {
      const delay = isReducedMotionPreferred() ? 0 : SEQUENCE_DURATIONS.pawnSettleDelayMs;
      const timer = setTimeout(() => dispatch({ type: 'FINISH_PAWN' }), delay);
      return () => clearTimeout(timer);
    }

    return animatePawnMovement({
      fromLevel: context.fromLevelNumber,
      toLevel,
      chapterUnlocked: !isLocked,
      onComplete: () => dispatch({ type: 'FINISH_PAWN' }),
    });
  }, [params, phase, context, dispatch]);
}

function startObjectiveOrUnlockTour(
  params: MapCoordinatorParams,
  context: SequenceContext,
  dispatch: Dispatch,
  timerRef: { current: ReturnType<typeof setTimeout> | null },
): (() => void) | null {
  const openNext = () => {
    timerRef.current = executeObjectivePhase(params, context.toLevelNumber ?? 0, () =>
      dispatch({ type: 'OBJECTIVE_OPENED' }),
    );
  };
  if (context.isVictory && context.toLevelNumber === SHOP_UNLOCK_LEVEL) {
    return maybeRunShopUnlockTour(openNext);
  }
  openNext();
  return null;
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

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      cancelTourRef.current?.();
      cancelTourRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!params.isReady || phase !== 'objective') return;
    if (!context || !context.toLevelNumber || !context.autoOpenNext) {
      dispatch({ type: 'OBJECTIVE_OPENED' });
      return;
    }
    const seqId = context.sequenceId || 'handled';
    if (handledIdRef.current === seqId) return;
    handledIdRef.current = seqId;
    cancelTourRef.current = startObjectiveOrUnlockTour(params, context, dispatch, timerRef);
  }, [params, phase, context, dispatch]);
}

export function useMapSequenceCoordinator(params: MapCoordinatorParams) {
  const phase = useResultSequenceStore((s) => s.phase);
  const context = useResultSequenceStore((s) => s.context);
  const dispatch = useResultSequenceStore((s) => s.dispatch);
  const skip = useResultSequenceStore((s) => s.skip);
  const isReady = params.isReady ?? true;

  useFlightPhase(isReady, phase, context?.fromLevelNumber, dispatch);
  usePawnPhase(params, phase, context, dispatch);
  useObjectivePhase(params, phase, context, dispatch);

  return {
    phase,
    handleMapClick: () => {
      if (phase === 'flight' || phase === 'pawn') skip();
    },
  };
}
