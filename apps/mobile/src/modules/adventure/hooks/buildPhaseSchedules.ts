import {
  SANCTUARY_BUILD_TIMINGS,
  type ActiveBuildPresentation,
  type PendingBuild,
} from '../../sanctuary/index.js';
import {
  playBuildSound,
  scheduleStoneLandingAudio,
  scrollSanctuaryIntoView,
  triggerBuildHaptic,
} from './useBuildPhaseTimeline.js';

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
  return () => {};
}

interface TimelineTiming {
  readonly scrollMs: number;
  readonly stonesMs: number;
  readonly riseMs: number;
  readonly stepGap: number;
}

function resolveTimings(build: PendingBuild, base: ActiveBuildPresentation): TimelineTiming {
  const smooth = scrollSanctuaryIntoView(build.chapterId, base.isShortVersion);
  return {
    scrollMs: base.isShortVersion ? 80 : smooth ? SANCTUARY_BUILD_TIMINGS.scrollMs : 150,
    stonesMs: base.isShortVersion ? 260 : SANCTUARY_BUILD_TIMINGS.stonesFlyMs,
    riseMs: base.isShortVersion ? 480 : SANCTUARY_BUILD_TIMINGS.tierRiseMs,
    stepGap: base.isShortVersion ? 150 : SANCTUARY_BUILD_TIMINGS.multiTierGapMs,
  };
}

function pushTierRiseTimers(
  timers: ReturnType<typeof setTimeout>[],
  opts: {
    readonly build: PendingBuild;
    readonly base: ActiveBuildPresentation;
    readonly setPresentation: (next: ActiveBuildPresentation | null) => void;
    readonly t: TimelineTiming;
  },
): number {
  const { build, base, setPresentation, t } = opts;
  const tierCount = Math.max(1, build.toTier - build.fromTier);
  for (let s = 0; s < tierCount; s += 1) {
    const tierNum = build.fromTier + 1 + s;
    const at = t.scrollMs + t.stonesMs + s * t.stepGap;
    timers.push(
      setTimeout(() => {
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
      }, at),
    );
  }
  const sheetDelay = base.isShortVersion ? 0 : 250;
  return t.scrollMs + t.stonesMs + (tierCount - 1) * t.stepGap + t.riseMs + sheetDelay;
}

export function scheduleAnimatedTimeline(
  build: PendingBuild,
  base: ActiveBuildPresentation,
  setPresentation: (next: ActiveBuildPresentation | null) => void,
  onConsumed: () => void,
): () => void {
  const timers: ReturnType<typeof setTimeout>[] = [];
  const t = resolveTimings(build, base);
  timers.push(
    setTimeout(() => {
      setPresentation({ ...base, stage: 'stones' });
      if (!base.isShortVersion) playBuildSound('stoneFly');
    }, t.scrollMs),
  );
  timers.push(...scheduleStoneLandingAudio(build.stonesGained, t.scrollMs));
  const sheetAt = pushTierRiseTimers(timers, { build, base, setPresentation, t });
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
