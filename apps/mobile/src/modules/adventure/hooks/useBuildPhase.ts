import { useEffect, useRef, useState } from 'react';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { isReducedMotionPreferred } from '../../board/index.js';
import { useDiscoveryStore } from '../../discovery/index.js';
import {
  SANCTUARY_SHORT_CONSTRUCT_THRESHOLD,
  useSanctuaryStore,
  type ActiveBuildPresentation,
} from '../../sanctuary/index.js';
import type { SequenceContext, SequencePhase } from '../model/sequenceTypes.js';
import type { Chapter } from '../model/types.js';
import type { useResultSequenceStore } from '../store/resultSequenceStore.js';
import { scheduleAnimatedTimeline, scheduleReducedTimeline } from './buildPhaseSchedules.js';
import { useBuildPhaseHandlers } from './useBuildPhaseActions.js';
import { createBuildPresBase } from './useBuildPhaseTimeline.js';

type Dispatch = ReturnType<typeof useResultSequenceStore.getState>['dispatch'];

function startBuildTimeline(params: {
  readonly context: SequenceContext;
  readonly chapters: readonly Chapter[];
  readonly dispatch: Dispatch;
  readonly setPresentation: (next: ActiveBuildPresentation | null) => void;
  readonly markConsumed: (skipped: boolean) => void;
}): () => void {
  const { context, chapters, dispatch, setPresentation, markConsumed } = params;
  const build = context.build;
  const chapter = build ? chapters.find((c) => c.id === build.chapterId) : undefined;
  if (!build || !chapter) {
    dispatch({ type: 'BUILD_SHEET_CLOSED' });
    return () => undefined;
  }
  const firstTier =
    isFeatureEnabled('discovery') && useDiscoveryStore.getState().data.seen.firstTier === undefined;
  if (firstTier) {
    void useDiscoveryStore.getState().takeNext({
      surface: 'endGame',
      endGameId: context.sequenceId,
      opensNewObjectiveSheet: context.openedNewObjective,
      eligibleIds: ['firstTier'],
    });
  }
  const isShort =
    !firstTier &&
    useSanctuaryStore.getState().buildsWatched >= SANCTUARY_SHORT_CONSTRUCT_THRESHOLD &&
    build.toTier < 4;
  const base = createBuildPresBase(build, chapter.colorKey, chapter.sanctuary, isShort);
  setPresentation(base);
  const run = isReducedMotionPreferred() ? scheduleReducedTimeline : scheduleAnimatedTimeline;
  return run(build, base, setPresentation, () => markConsumed(false));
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

export function useBuildPhase(params: {
  readonly isReady: boolean;
  readonly phase: SequencePhase;
  readonly context: SequenceContext | null;
  readonly chapters: readonly Chapter[];
  readonly dispatch: Dispatch;
}) {
  const { isReady, phase, context, chapters, dispatch } = params;
  const [presentation, setPresentation] = useState<ActiveBuildPresentation | null>(null);
  const startedAtRef = useRef(0);
  const consumedRef = useRef(false);
  const handlers = useBuildPhaseHandlers({
    context,
    chapters,
    dispatch,
    startedAtRef,
    consumedRef,
    setPresentation,
  });
  usePendingBuildStarter(isReady, phase, dispatch);

  const { markConsumed } = handlers;
  useEffect(() => {
    if (!isReady || phase !== 'build' || !context?.build) {
      setPresentation(null);
      consumedRef.current = false;
      return;
    }
    startedAtRef.current = Date.now();
    consumedRef.current = false;
    return startBuildTimeline({ context, chapters, dispatch, setPresentation, markConsumed });
  }, [isReady, phase, context, chapters, dispatch, markConsumed]);

  return {
    presentation,
    skipBubble: handlers.skipBubble,
    handleSkip: handlers.handleSkip,
    handleContinue: handlers.handleContinue,
    handleViewSanctuary: handlers.handleViewSanctuary,
  };
}
