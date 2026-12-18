import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { analyticsService } from '../../../services/analyticsService.js';
import { useDiscoveryStore } from '../../discovery/index.js';
import {
  resolveSkipToastText,
  SANCTUARY_BUILD_TIMINGS,
  useSanctuaryStore,
  type ActiveBuildPresentation,
  type PendingBuild,
} from '../../sanctuary/index.js';
import type { SequenceContext } from '../model/sequenceTypes.js';
import type { Chapter } from '../model/types.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';
import { playBuildSound, stopBuildAudio } from './useBuildPhaseTimeline.js';

type Dispatch = ReturnType<typeof useResultSequenceStore.getState>['dispatch'];

function useSkipToast() {
  const [skipBubble, setSkipBubble] = useState<{
    readonly tierName: string;
    readonly rewardName: string;
  } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );
  const showToast = useCallback(
    (toast: { readonly tierName: string; readonly rewardName: string }) => {
      setSkipBubble(toast);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(
        () => setSkipBubble(null),
        SANCTUARY_BUILD_TIMINGS.shortSkipBubbleMs,
      );
    },
    [],
  );
  return { skipBubble, showToast };
}

function trackSkipAndToast(params: {
  readonly build: PendingBuild;
  readonly chapters: readonly Chapter[];
  readonly elapsedMs: number;
  readonly t: (k: string, o?: Record<string, unknown>) => string;
  readonly showToast: (toast: { readonly tierName: string; readonly rewardName: string }) => void;
}): void {
  const { build, chapters, elapsedMs, t, showToast } = params;
  analyticsService.track({
    eventName: 'build_sequence_skipped',
    properties: { chapter_id: build.chapterId, tier: build.toTier, elapsed_ms: elapsedMs },
  });
  const ch = chapters.find((c) => c.id === build.chapterId);
  if (ch) showToast(resolveSkipToastText(build, ch.sanctuary, t));
}

function useMarkBuildConsumed(consumedRef: MutableRefObject<boolean>) {
  return useCallback(
    (skipped: boolean) => {
      if (consumedRef.current) return;
      consumedRef.current = true;
      void useSanctuaryStore.getState().completeNextPendingBuild({ skipped });
    },
    [consumedRef],
  );
}

function useContinueAndViewHandlers(
  markConsumed: (skipped: boolean) => void,
  setPresentation: (next: ActiveBuildPresentation | null) => void,
  dispatch: Dispatch,
) {
  const navigate = useNavigate();
  const handleContinue = useCallback(() => {
    stopBuildAudio();
    markConsumed(false);
    setPresentation(null);
    useDiscoveryStore.getState().dismissActive();
    dispatch({ type: 'BUILD_SHEET_CLOSED' });
  }, [dispatch, markConsumed, setPresentation]);
  const handleViewSanctuary = useCallback(
    (chapterId: string) => {
      stopBuildAudio();
      markConsumed(false);
      setPresentation(null);
      dispatch({ type: 'OPEN_SANCTUARY' });
      void navigate(`/sanctuary/${chapterId}`);
    },
    [dispatch, markConsumed, navigate, setPresentation],
  );
  return { handleContinue, handleViewSanctuary };
}

export function useBuildPhaseHandlers(params: {
  readonly context: SequenceContext | null;
  readonly chapters: readonly Chapter[];
  readonly dispatch: Dispatch;
  readonly startedAtRef: MutableRefObject<number>;
  readonly consumedRef: MutableRefObject<boolean>;
  readonly setPresentation: (next: ActiveBuildPresentation | null) => void;
}) {
  const { context, chapters, dispatch, startedAtRef, consumedRef, setPresentation } = params;
  const { t } = useTranslation();
  const { skipBubble, showToast } = useSkipToast();
  const markConsumed = useMarkBuildConsumed(consumedRef);
  const { handleContinue, handleViewSanctuary } = useContinueAndViewHandlers(
    markConsumed,
    setPresentation,
    dispatch,
  );
  const handleSkip = useCallback(() => {
    stopBuildAudio();
    playBuildSound('buildSkip');
    const currentPhase = useResultSequenceStore.getState().phase;
    const buildToSkip = context?.build ?? useSanctuaryStore.getState().pendingBuilds[0];
    if (buildToSkip) {
      markConsumed(true);
      trackSkipAndToast({
        build: buildToSkip,
        chapters,
        elapsedMs: Date.now() - startedAtRef.current,
        t,
        showToast,
      });
    }
    setPresentation(null);
    useDiscoveryStore.getState().dismissActive();
    dispatch({ type: 'SKIP' });
    if (currentPhase === 'flight' && buildToSkip) dispatch({ type: 'SKIP' });
  }, [context, chapters, t, dispatch, markConsumed, startedAtRef, setPresentation, showToast]);
  return { skipBubble, markConsumed, handleSkip, handleContinue, handleViewSanctuary };
}
