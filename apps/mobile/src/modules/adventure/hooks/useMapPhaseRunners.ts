import { useEffect, useRef } from 'react';
import type { SequenceContext, SequencePhase } from '../model/sequenceTypes.js';
import type { AdventureLevel, Chapter } from '../model/types.js';
import { launchFlyingTokens } from '../services/flyingTokens.js';
import { scrollTargetIntoViewIfNeeded } from '../services/mapScrollUtils.js';
import { runMapReturnSequence } from '../services/mapReturnSequence.js';
import { resolveSanctuaryPostFlight } from '../services/sanctuaryFlightResolver.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';
import { runPawnAfterReturnScroll } from './pawnPhaseRunner.js';

export interface MapCoordinatorParams {
  readonly chapters: readonly Chapter[];
  readonly allLevels: readonly AdventureLevel[];
  readonly isChapterUnlocked: (chapter: Chapter) => boolean;
  readonly openObjective: (level: AdventureLevel) => void;
  readonly isReady?: boolean;
}

export type SequenceDispatch = ReturnType<typeof useResultSequenceStore.getState>['dispatch'];

export function useFlightPhase(
  isReady: boolean,
  phase: SequencePhase,
  fromLevel: number | undefined,
  dispatch: SequenceDispatch,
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

export function usePawnPhase(
  params: MapCoordinatorParams,
  phase: SequencePhase,
  context: SequenceContext | null,
  dispatch: SequenceDispatch,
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

export function useObjectivePhase(
  params: MapCoordinatorParams,
  phase: SequencePhase,
  context: SequenceContext | null,
  dispatch: SequenceDispatch,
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
