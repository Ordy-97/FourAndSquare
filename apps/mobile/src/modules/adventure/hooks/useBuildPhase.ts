import { useEffect, useRef, useState } from 'react';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { isReducedMotionPreferred } from '../../board/index.js';
import {
  SANCTUARY_BUILD_TIMINGS,
  SANCTUARY_SHORT_CONSTRUCT_THRESHOLD,
  useSanctuaryStore,
  type ActiveBuildPresentation,
  type PendingBuild,
} from '../../sanctuary/index.js';
import type { SequenceContext, SequencePhase } from '../model/sequenceTypes.js';
import type { Chapter } from '../model/types.js';
import type { useResultSequenceStore } from '../store/resultSequenceStore.js';
import { useBuildPhaseHandlers } from './useBuildPhaseActions.js';
import {
  createBuildPresBase,
  playBuildSound,
  scheduleStoneLandingAudio,
  scrollSanctuaryIntoView,
  triggerBuildHaptic,
} from './useBuildPhaseTimeline.js';

type Dispatch = ReturnType<typeof useResultSequenceStore.getState>['dispatch'];

function scheduleReducedTimeline(
  build: PendingBuild,
  base: ActiveBuildPresentation,
  setPresentation: (next: ActiveBuildPresentation | null) => void,
  onConsumed: () => void,
): () => void {
  scrollSanctuaryIntoView(build.chapterId, true);
  setPresentation({ ...base, stage: 'sheet', displayedTier: build.toTier });
  playBuildSound(build.toTier >= 4 ? 'sanctuaryComplete' : 'tierReward');
  onConsumed();
  return () => {};
}

function scheduleAnimatedTimeline(
  build: PendingBuild,
  base: ActiveBuildPresentation,
  setPresentation: (next: ActiveBuildPresentation | null) => void,
  onConsumed: () => void,
): () => void {
  const timers: ReturnType<typeof setTimeout>[] = [];
  const smooth = scrollSanctuaryIntoView(build.chapterId, base.isShortVersion);
  const scrollMs = base.isShortVersion ? 80 : smooth ? SANCTUARY_BUILD_TIMINGS.scrollMs : 150;
  const stonesMs = base.isShortVersion ? 260 : SANCTUARY_BUILD_TIMINGS.stonesFlyMs;
  const riseMs = base.isShortVersion ? 480 : SANCTUARY_BUILD_TIMINGS.tierRiseMs;
  const stepGap = base.isShortVersion ? 150 : SANCTUARY_BUILD_TIMINGS.multiTierGapMs;

  timers.push(
    setTimeout(() => {
      setPresentation({ ...base, stage: 'stones' });
      if (!base.isShortVersion) playBuildSound('stoneFly');
    }, scrollMs),
  );
  timers.push(...scheduleStoneLandingAudio(build.stonesGained, scrollMs));

  const tierCount = Math.max(1, build.toTier - build.fromTier);
  for (let s = 0; s < tierCount; s += 1) {
    const tierNum = build.fromTier + 1 + s;
    timers.push(
      setTimeout(
        () => {
          setPresentation({
            ...base,
            stage: 'rise',
            displayedTier: tierNum,
            isRising: true,
            showBursts: !base.isShortVersion,
          });
          playBuildSound(
            tierNum >= 4 ? 'sanctuaryComplete' : 'tierRise',
            base.isShortVersion ? 1.85 : 1,
          );
          triggerBuildHaptic('success');
        },
        scrollMs + stonesMs + s * stepGap,
      ),
    );
  }

  const sheetAt = scrollMs + stonesMs + (tierCount - 1) * stepGap + riseMs;
  timers.push(
    setTimeout(() => {
      setPresentation({
        ...base,
        stage: 'sheet',
        displayedTier: build.toTier,
        isRising: false,
        showBursts: false,
      });
      if (build.toTier < 4) playBuildSound('tierReward');
      onConsumed();
    }, sheetAt),
  );

  return () => timers.forEach(clearTimeout);
}

function useBuildTimelineEffect(params: {
  readonly isReady: boolean;
  readonly phase: SequencePhase;
  readonly context: SequenceContext | null;
  readonly chapters: readonly Chapter[];
  readonly dispatch: Dispatch;
  readonly startedAtRef: { current: number };
  readonly consumedRef: { current: boolean };
  readonly setPresentation: (next: ActiveBuildPresentation | null) => void;
  readonly markConsumed: (skipped: boolean) => void;
}) {
  const {
    isReady,
    phase,
    context,
    chapters,
    dispatch,
    startedAtRef,
    consumedRef,
    setPresentation,
    markConsumed,
  } = params;
  useEffect(() => {
    if (!isReady || phase !== 'build' || !context?.build) {
      setPresentation(null);
      consumedRef.current = false;
      return;
    }
    const chapter = chapters.find((c) => c.id === context.build?.chapterId);
    if (!chapter) {
      dispatch({ type: 'BUILD_SHEET_CLOSED' });
      return;
    }
    startedAtRef.current = Date.now();
    consumedRef.current = false;
    const isShort =
      useSanctuaryStore.getState().buildsWatched >= SANCTUARY_SHORT_CONSTRUCT_THRESHOLD &&
      context.build.toTier < 4;
    const base = createBuildPresBase(context.build, chapter.colorKey, chapter.sanctuary, isShort);
    setPresentation(base);
    const run = isReducedMotionPreferred() ? scheduleReducedTimeline : scheduleAnimatedTimeline;
    return run(context.build, base, setPresentation, () => markConsumed(false));
  }, [
    isReady,
    phase,
    context,
    chapters,
    dispatch,
    startedAtRef,
    consumedRef,
    setPresentation,
    markConsumed,
  ]);
}

export function useBuildPhase(params: {
  readonly isReady: boolean;
  readonly phase: SequencePhase;
  readonly context: SequenceContext | null;
  readonly chapters: readonly Chapter[];
  readonly dispatch: Dispatch;
}) {
  const { isReady, phase, context, chapters, dispatch } = params;
  const pendingBuilds = useSanctuaryStore((s) => s.pendingBuilds);
  const isSanctuaryLoaded = useSanctuaryStore((s) => s.isLoaded);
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

  useBuildTimelineEffect({
    isReady,
    phase,
    context,
    chapters,
    dispatch,
    startedAtRef,
    consumedRef,
    setPresentation,
    markConsumed: handlers.markConsumed,
  });

  return {
    presentation,
    skipBubble: handlers.skipBubble,
    handleSkip: handlers.handleSkip,
    handleContinue: handlers.handleContinue,
    handleViewSanctuary: handlers.handleViewSanctuary,
  };
}
