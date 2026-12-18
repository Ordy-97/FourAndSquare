import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react';
import { isReducedMotionPreferred } from '../../board/index.js';
import { useSanctuaryStore } from '../../sanctuary/index.js';
import { SEQUENCE_DURATIONS } from '../config/sequenceConfig.js';
import type { SequenceContext, SequencePhase, StoneFillPayload } from '../model/sequenceTypes.js';
import type { useResultSequenceStore } from '../store/resultSequenceStore.js';
import {
  playBuildSound,
  scrollSanctuaryIntoView,
  stopBuildAudio,
  triggerBuildHaptic,
} from './useBuildPhaseTimeline.js';
import { useReserveToastNotice } from './useMotifAndReservePhase.js';

export { useMotifPhase } from './useMotifAndReservePhase.js';
type Dispatch = ReturnType<typeof useResultSequenceStore.getState>['dispatch'];
type ActivePayload = { readonly payload: StoneFillPayload; readonly fromLevelNumber?: number };

export interface ActiveStoneFillState {
  readonly payload: StoneFillPayload;
  readonly fromLevelNumber?: number;
  readonly stage: 'stones' | 'gauge';
  readonly displayedStones: number;
  readonly showImpact: boolean;
}

function useStoneFillCallbacks(
  activePayloadRef: MutableRefObject<ActivePayload | null>,
  holdTimerRef: MutableRefObject<ReturnType<typeof setTimeout> | null>,
  setStoneFillState: (next: ActiveStoneFillState | null) => void,
  dispatch: Dispatch,
) {
  const handleStoneLaunch = useCallback(() => playBuildSound('stoneFly'), []);
  const handleStoneLand = useCallback((i: number) => {
    playBuildSound('stoneLand', Math.pow(2, (i * 2) / 12));
    triggerBuildHaptic('light');
  }, []);
  const handleStonesComplete = useCallback(() => {
    const active = activePayloadRef.current;
    if (!active) return;
    stopBuildAudio(['stoneFly', 'stoneLand']);
    setStoneFillState({
      ...active,
      stage: 'gauge',
      displayedStones: active.payload.toStones,
      showImpact: true,
    });
    triggerBuildHaptic('light');
    holdTimerRef.current = setTimeout(() => {
      useSanctuaryStore.getState().clearLastCreditSummary();
      dispatch({ type: 'FINISH_STONE_FILL' });
    }, SEQUENCE_DURATIONS.stoneFillHoldMs);
  }, [activePayloadRef, holdTimerRef, setStoneFillState, dispatch]);
  return { handleStoneLaunch, handleStoneLand, handleStonesComplete };
}

function runStoneFillEffect(opts: {
  readonly isReady: boolean;
  readonly phase: SequencePhase;
  readonly stoneFill?: StoneFillPayload;
  readonly fromLevelNumber?: number;
  readonly activePayloadRef: MutableRefObject<ActivePayload | null>;
  readonly holdTimerRef: MutableRefObject<ReturnType<typeof setTimeout> | null>;
  readonly setStoneFillState: (next: ActiveStoneFillState | null) => void;
  readonly dispatch: Dispatch;
}): (() => void) | void {
  if (opts.holdTimerRef.current) clearTimeout(opts.holdTimerRef.current);
  opts.holdTimerRef.current = null;
  if (!opts.isReady || opts.phase !== 'stoneFill' || !opts.stoneFill) {
    opts.activePayloadRef.current = null;
    opts.setStoneFillState(null);
    return;
  }
  if (isReducedMotionPreferred()) {
    scrollSanctuaryIntoView(opts.stoneFill.chapterId, true);
    useSanctuaryStore.getState().clearLastCreditSummary();
    opts.dispatch({ type: 'FINISH_STONE_FILL' });
    return;
  }
  opts.activePayloadRef.current = {
    payload: opts.stoneFill,
    fromLevelNumber: opts.fromLevelNumber,
  };
  opts.setStoneFillState({
    payload: opts.stoneFill,
    fromLevelNumber: opts.fromLevelNumber,
    stage: 'stones',
    displayedStones: opts.stoneFill.fromStones,
    showImpact: false,
  });
  return () => {
    if (opts.holdTimerRef.current) clearTimeout(opts.holdTimerRef.current);
    opts.holdTimerRef.current = null;
    stopBuildAudio(['stoneFly', 'stoneLand']);
  };
}

export function useStoneFillPhase(
  isReady: boolean,
  phase: SequencePhase,
  context: SequenceContext | null,
  dispatch: Dispatch,
) {
  const [stoneFillState, setStoneFillState] = useState<ActiveStoneFillState | null>(null);
  const reserveNotice = useReserveToastNotice(isReady, phase, context?.reserveStones);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activePayloadRef = useRef<ActivePayload | null>(null);
  const stoneFill = context?.stoneFill;
  const fromLevelNumber = context?.fromLevelNumber;
  useEffect(
    () =>
      runStoneFillEffect({
        isReady,
        phase,
        stoneFill,
        fromLevelNumber,
        activePayloadRef,
        holdTimerRef,
        setStoneFillState,
        dispatch,
      }),
    [isReady, phase, stoneFill, fromLevelNumber, dispatch],
  );
  return {
    stoneFillState,
    reserveNotice,
    ...useStoneFillCallbacks(activePayloadRef, holdTimerRef, setStoneFillState, dispatch),
  };
}
