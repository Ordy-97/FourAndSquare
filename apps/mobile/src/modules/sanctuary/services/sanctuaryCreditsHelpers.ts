import { SANCTUARY_TIER_COUNT } from '../config/sanctuaryConfig.js';
import type {
  ChapterSanctuary,
  ChapterSanctuaryProgress,
  PendingBuild,
  SanctuaryData,
} from '../model/schema.js';

export type StoneSource = 'adventure' | 'carnet' | 'daily' | 'expedition' | 'catchup';

export interface SanctuaryChapterMeta {
  readonly id: string;
  readonly number: number;
  readonly unlocked: boolean;
  readonly sanctuary: ChapterSanctuary;
}

export interface CreditStonesInput {
  readonly amount: number;
  readonly source: StoneSource;
  readonly levelChapterId?: string | null;
  readonly attemptId: string;
}

export interface CreditChapterContext {
  readonly chapters: readonly SanctuaryChapterMeta[];
  readonly activeChapterId: string | null;
}

export interface TierBuiltEvent {
  readonly chapterId: string;
  readonly tierNumber: number;
  readonly rewardIds: readonly string[];
  readonly trigger: 'auto' | 'catchup';
}

export function getProgress(state: SanctuaryData, chapterId: string): ChapterSanctuaryProgress {
  return state.progress[chapterId] ?? { builtTiers: 0, stones: 0 };
}

export function findFirstUnfinishedUnlocked(
  state: SanctuaryData,
  chapters: readonly SanctuaryChapterMeta[],
): SanctuaryChapterMeta | null {
  const sorted = [...chapters].sort((a, b) => a.number - b.number);
  return (
    sorted.find(
      (ch) => ch.unlocked && getProgress(state, ch.id).builtTiers < SANCTUARY_TIER_COUNT,
    ) ?? null
  );
}

export function advanceChapterStones(
  chapter: SanctuaryChapterMeta,
  current: ChapterSanctuaryProgress,
  incoming: number,
  trigger: 'auto' | 'catchup',
) {
  let built = current.builtTiers;
  let stones = current.stones + incoming;
  const rewardIds: string[] = [];
  const tierEvents: TierBuiltEvent[] = [];

  while (built < SANCTUARY_TIER_COUNT) {
    const tier = chapter.sanctuary.tiers[built];
    if (!tier || stones < tier.cost) break;
    stones -= tier.cost;
    built += 1;
    const rewards = tier.secondaryRewardId
      ? [tier.rewardId, tier.secondaryRewardId]
      : [tier.rewardId];
    rewardIds.push(...rewards);
    tierEvents.push({ chapterId: chapter.id, tierNumber: built, rewardIds: rewards, trigger });
  }
  const overflow = built >= SANCTUARY_TIER_COUNT ? stones : 0;
  return {
    nextProgress: { builtTiers: built, stones: built >= SANCTUARY_TIER_COUNT ? 0 : stones },
    overflow,
    rewardIds,
    tierEvents,
  };
}

export interface DistributeStonesParams {
  readonly state: SanctuaryData;
  readonly amount: number;
  readonly firstTarget: SanctuaryChapterMeta | null;
  readonly ctx: CreditChapterContext;
  readonly trigger: 'auto' | 'catchup';
}

export function distributeStones({
  state,
  amount,
  firstTarget,
  ctx,
  trigger,
}: DistributeStonesParams) {
  const progress = { ...state.progress };
  const builtTiers: TierBuiltEvent[] = [];
  const addedBuilds: PendingBuild[] = [];
  let primaryChapterId: string | null = null;
  let remaining = amount;
  let target = firstTarget;

  while (remaining > 0 && target) {
    primaryChapterId ??= target.id;
    const prev = progress[target.id] ?? { builtTiers: 0, stones: 0 };
    const step = advanceChapterStones(target, prev, remaining, trigger);
    progress[target.id] = step.nextProgress;
    builtTiers.push(...step.tierEvents);
    if (step.nextProgress.builtTiers > prev.builtTiers) {
      addedBuilds.push({
        chapterId: target.id,
        fromTier: prev.builtTiers,
        toTier: step.nextProgress.builtTiers,
        rewardIds: step.rewardIds,
        stonesGained: remaining - step.overflow,
      });
    }
    remaining = step.overflow;
    target =
      remaining > 0 ? findFirstUnfinishedUnlocked({ ...state, progress }, ctx.chapters) : null;
  }
  return { progress, builtTiers, addedBuilds, reserveDelta: remaining, primaryChapterId };
}
