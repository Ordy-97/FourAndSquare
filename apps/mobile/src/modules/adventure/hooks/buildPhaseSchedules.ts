import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useDiscoveryStore } from '../../discovery/index.js';
import {
  SANCTUARY_BUILD_TIMINGS,
  SANCTUARY_SHORT_CONSTRUCT_THRESHOLD,
  useSanctuaryStore,
  type ActiveBuildPresentation,
  type PendingBuild,
} from '../../sanctuary/index.js';
import type { SequenceContext } from '../model/sequenceTypes.js';
import type { Chapter } from '../model/types.js';
import type { useResultSequenceStore } from '../store/resultSequenceStore.js';
import {
  createBuildPresBase,
  playBuildSound,
  scrollSanctuaryIntoView,
  stopBuildAudio,
  triggerBuildHaptic,
} from './useBuildPhaseTimeline.js';

type Dispatch = ReturnType<typeof useResultSequenceStore.getState>['dispatch'];

export function setupBuildBase(
  context: SequenceContext,
  chapters: readonly Chapter[],
  dispatch: Dispatch,
): ActiveBuildPresentation | null {
  const build = context.build;
  const chapter = build ? chapters.find((c) => c.id === build.chapterId) : undefined;
  if (!build || !chapter) {
    dispatch({ type: 'BUILD_SHEET_CLOSED' });
    return null;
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
  return createBuildPresBase({
    build,
    colorKey: chapter.colorKey,
    sanctuary: chapter.sanctuary,
    isShortVersion: isShort,
    fromLevelNumber: context.fromLevelNumber,
  });
}

export function scheduleReducedTimeline(
  build: PendingBuild,
  base: ActiveBuildPresentation,
  setPresentation: (next: ActiveBuildPresentation | null) => void,
  onConsumed: () => void,
): () => void {
  scrollSanctuaryIntoView(build.chapterId, true);
  setPresentation({ ...base, stage: 'sheet', displayedTier: build.toTier });
  playBuildSound(build.toTier >= 4 ? 'sanctuaryComplete' : 'tierReward');
  onConsumed();
  return () => stopBuildAudio();
}

function scheduleRiseStep(
  base: ActiveBuildPresentation,
  tierNum: number,
  delayMs: number,
  setPresentation: (next: ActiveBuildPresentation | null) => void,
) {
  return setTimeout(() => {
    setPresentation({
      ...base,
      stage: 'rise',
      displayedTier: tierNum,
      isRising: true,
      showBursts: !base.isShortVersion,
    });
    playBuildSound(tierNum >= 4 ? 'sanctuaryComplete' : 'tierRise', base.isShortVersion ? 1.85 : 1);
    triggerBuildHaptic('success');
  }, delayMs);
}

export function scheduleTierRiseAndSheet(
  base: ActiveBuildPresentation,
  setPresentation: (next: ActiveBuildPresentation | null) => void,
  onConsumed: () => void,
): () => void {
  const { build, isShortVersion } = base;
  const riseMs = isShortVersion ? 480 : SANCTUARY_BUILD_TIMINGS.tierRiseMs;
  const stepGap = isShortVersion ? 150 : SANCTUARY_BUILD_TIMINGS.multiTierGapMs;
  const tierCount = Math.max(1, build.toTier - build.fromTier);
  const timers: ReturnType<typeof setTimeout>[] = [];

  stopBuildAudio(['stoneFly', 'stoneLand']);
  for (let s = 0; s < tierCount; s += 1) {
    timers.push(scheduleRiseStep(base, build.fromTier + 1 + s, s * stepGap, setPresentation));
  }
  const sheetDelay = (tierCount - 1) * stepGap + riseMs + (isShortVersion ? 0 : 250);
  timers.push(
    setTimeout(() => {
      setPresentation({
        ...base,
        stage: 'sheet',
        displayedTier: build.toTier,
        isRising: false,
        showBursts: false,
      });
      if (build.toTier < 4) {
        stopBuildAudio(['tierRise']);
        playBuildSound('tierReward');
      }
      onConsumed();
    }, sheetDelay),
  );
  return () => timers.forEach(clearTimeout);
}
