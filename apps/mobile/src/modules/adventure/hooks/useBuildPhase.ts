import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { isReducedMotionPreferred } from '../../board/index.js';
import { useSanctuaryStore, type ActiveBuildPresentation } from '../../sanctuary/index.js';
import type { SequenceContext, SequencePhase } from '../model/sequenceTypes.js';
import type { Chapter } from '../model/types.js';
import type { useResultSequenceStore } from '../store/resultSequenceStore.js';
import {
  scheduleReducedTimeline,
  scheduleTierRiseAndSheet,
  setupBuildBase,
} from './buildPhaseSchedules.js';
import { useBuildPhaseHandlers } from './useBuildPhaseActions.js';
import { playBuildSound, stopBuildAudio, triggerBuildHaptic } from './useBuildPhaseTimeline.js';

type Dispatch = ReturnType<typeof useResultSequenceStore.getState>['dispatch'];
interface BuildRefs {
  readonly startedAtRef: MutableRefObject<number>;
  readonly consumedRef: MutableRefObject<boolean>;
  readonly riseCleanupRef: MutableRefObject<(() => void) | null>;
  readonly baseRef: MutableRefObject<ActiveBuildPresentation | null>;
}

function usePendingBuildStarter(isReady: boolean, phase: SequencePhase, dispatch: Dispatch) {
  const pendingBuilds = useSanctuaryStore((s) => s.pendingBuilds);
  const isSanctuaryLoaded = useSanctuaryStore((s) => s.isLoaded);
  useEffect(() => {
    if (
      isReady &&
      isFeatureEnabled('sanctuaries') &&
      isSanctuaryLoaded &&
      phase === 'idle' &&
      pendingBuilds[0]
    ) {
      dispatch({ type: 'START_BUILD', build: pendingBuilds[0] });
    }
  }, [isReady, isSanctuaryLoaded, phase, pendingBuilds, dispatch]);
}

function useBuildStoneCallbacks(
  baseRef: MutableRefObject<ActiveBuildPresentation | null>,
  riseCleanupRef: MutableRefObject<(() => void) | null>,
  setPresentation: (next: ActiveBuildPresentation | null) => void,
  markConsumed: (skipped: boolean) => void,
) {
  const handleStonesLaunch = useCallback(() => {
    if (baseRef.current && !baseRef.current.isShortVersion) playBuildSound('stoneFly');
  }, [baseRef]);
  const handleStoneLand = useCallback((i: number) => {
    playBuildSound('stoneLand', Math.pow(2, (i * 2) / 12));
    triggerBuildHaptic('light');
  }, []);
  const handleStonesComplete = useCallback(() => {
    if (!baseRef.current) return;
    riseCleanupRef.current?.();
    riseCleanupRef.current = scheduleTierRiseAndSheet(baseRef.current, setPresentation, () =>
      markConsumed(false),
    );
  }, [baseRef, riseCleanupRef, setPresentation, markConsumed]);
  return { handleStonesLaunch, handleStoneLand, handleStonesComplete };
}

function runActiveBuildEffect(p: {
  readonly isReady: boolean;
  readonly phase: SequencePhase;
  readonly context: SequenceContext | null;
  readonly chapters: readonly Chapter[];
  readonly dispatch: Dispatch;
  readonly markConsumed: (skipped: boolean) => void;
  readonly setPresentation: (next: ActiveBuildPresentation | null) => void;
  readonly refs: BuildRefs;
}): (() => void) | void {
  p.refs.riseCleanupRef.current?.();
  p.refs.riseCleanupRef.current = null;
  if (!p.isReady || p.phase !== 'build' || !p.context?.build) {
    p.refs.baseRef.current = null;
    p.setPresentation(null);
    p.refs.consumedRef.current = false;
    return;
  }
  p.refs.startedAtRef.current = Date.now();
  p.refs.consumedRef.current = false;
  const base = setupBuildBase(p.context, p.chapters, p.dispatch);
  p.refs.baseRef.current = base;
  if (!base) return;
  if (isReducedMotionPreferred())
    return scheduleReducedTimeline(base.build, base, p.setPresentation, () =>
      p.markConsumed(false),
    );
  p.setPresentation(base);
  return () => {
    p.refs.riseCleanupRef.current?.();
    p.refs.riseCleanupRef.current = null;
    stopBuildAudio();
  };
}

function useBuildRefs(): BuildRefs {
  const startedAtRef = useRef(0);
  const consumedRef = useRef(false);
  const riseCleanupRef = useRef<(() => void) | null>(null);
  const baseRef = useRef<ActiveBuildPresentation | null>(null);
  return useMemo(() => ({ startedAtRef, consumedRef, riseCleanupRef, baseRef }), []);
}

function useBuildLifecycleEffect(
  p: {
    readonly isReady: boolean;
    readonly phase: SequencePhase;
    readonly context: SequenceContext | null;
    readonly chapters: readonly Chapter[];
    readonly dispatch: Dispatch;
  },
  markConsumed: (skipped: boolean) => void,
  setPresentation: (next: ActiveBuildPresentation | null) => void,
  refs: BuildRefs,
) {
  useEffect(
    () => runActiveBuildEffect({ ...p, markConsumed, setPresentation, refs }),
    // refs holds stable refs; p fields are read directly inside
    [p.isReady, p.phase, p.context, p.chapters, p.dispatch, markConsumed, setPresentation, refs],
  );
}

export function useBuildPhase(params: {
  readonly isReady: boolean;
  readonly phase: SequencePhase;
  readonly context: SequenceContext | null;
  readonly chapters: readonly Chapter[];
  readonly dispatch: Dispatch;
}) {
  const { isReady, phase, context, chapters, dispatch } = params;
  const [presentation, setPresentation] = useState<ActiveBuildPresentation | null>(null);
  const refs = useBuildRefs();
  const handlers = useBuildPhaseHandlers({
    context,
    chapters,
    dispatch,
    startedAtRef: refs.startedAtRef,
    consumedRef: refs.consumedRef,
    setPresentation,
  });
  usePendingBuildStarter(isReady, phase, dispatch);
  useBuildLifecycleEffect(params, handlers.markConsumed, setPresentation, refs);
  const stoneCallbacks = useBuildStoneCallbacks(
    refs.baseRef,
    refs.riseCleanupRef,
    setPresentation,
    handlers.markConsumed,
  );
  return { presentation, ...handlers, ...stoneCallbacks };
}
