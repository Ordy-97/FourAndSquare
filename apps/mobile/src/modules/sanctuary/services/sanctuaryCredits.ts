import {
  hasClaimedAttempt,
  MAX_CREDITED_ATTEMPT_IDS,
  recordClaimedAttempt,
} from '../../../shared/storage/index.js';
import { SANCTUARY_TIER_COUNT } from '../config/sanctuaryConfig.js';
import type { SanctuaryData } from '../model/schema.js';
import {
  distributeStones,
  findFirstUnfinishedUnlocked,
  getProgress,
  type CreditChapterContext,
  type CreditStonesInput,
  type SanctuaryChapterMeta,
  type TierBuiltEvent,
} from './sanctuaryCreditsHelpers.js';

export type {
  StoneSource,
  SanctuaryChapterMeta,
  CreditStonesInput,
  CreditChapterContext,
  TierBuiltEvent,
} from './sanctuaryCreditsHelpers.js';

export interface CreditStonesResult {
  readonly nextState: SanctuaryData;
  readonly stonesCredited: number;
  readonly wentToReserve: number;
  readonly alreadyCredited: boolean;
  readonly builtTiers: readonly TierBuiltEvent[];
  readonly primaryChapterId: string | null;
}

function resolveLevelChapterTarget(
  state: SanctuaryData,
  chapterId: string,
  ctx: CreditChapterContext,
): { readonly blocked: boolean; readonly chapter: SanctuaryChapterMeta | null } {
  const levelChap = ctx.chapters.find((ch) => ch.id === chapterId);
  if (!levelChap || !levelChap.unlocked) return { blocked: true, chapter: null };
  if (getProgress(state, levelChap.id).builtTiers < SANCTUARY_TIER_COUNT) {
    return { blocked: false, chapter: levelChap };
  }
  return { blocked: false, chapter: findFirstUnfinishedUnlocked(state, ctx.chapters) };
}

function resolveInitialTarget(
  state: SanctuaryData,
  input: CreditStonesInput,
  ctx: CreditChapterContext,
): { readonly blocked: boolean; readonly chapter: SanctuaryChapterMeta | null } {
  const fromLevel = input.source === 'adventure' || input.source === 'catchup';
  if (fromLevel && input.levelChapterId) {
    return resolveLevelChapterTarget(state, input.levelChapterId, ctx);
  }
  const activeChap = ctx.activeChapterId
    ? ctx.chapters.find((ch) => ch.id === ctx.activeChapterId)
    : undefined;
  if (activeChap?.unlocked && getProgress(state, activeChap.id).builtTiers < SANCTUARY_TIER_COUNT) {
    return { blocked: false, chapter: activeChap };
  }
  return { blocked: false, chapter: findFirstUnfinishedUnlocked(state, ctx.chapters) };
}

function noopResult(state: SanctuaryData, alreadyCredited: boolean): CreditStonesResult {
  return {
    nextState: state,
    stonesCredited: 0,
    wentToReserve: 0,
    alreadyCredited,
    builtTiers: [],
    primaryChapterId: null,
  };
}

export function creditStones(
  state: SanctuaryData,
  input: CreditStonesInput,
  ctx: CreditChapterContext,
): CreditStonesResult {
  if (input.amount <= 0) return noopResult(state, false);
  if (hasClaimedAttempt(state.creditedAttemptIds, input.attemptId)) return noopResult(state, true);
  const resolved = resolveInitialTarget(state, input, ctx);
  if (resolved.blocked) return noopResult(state, false);

  const trigger = input.source === 'catchup' ? 'catchup' : 'auto';
  const dist = distributeStones({
    state,
    amount: input.amount,
    firstTarget: resolved.chapter,
    ctx,
    trigger,
  });
  const creditedAttemptIds = recordClaimedAttempt(
    state.creditedAttemptIds,
    input.attemptId,
    MAX_CREDITED_ATTEMPT_IDS,
  );
  return {
    nextState: {
      ...state,
      progress: dist.progress,
      reserve: state.reserve + dist.reserveDelta,
      pendingBuilds: [...state.pendingBuilds, ...dist.addedBuilds],
      creditedAttemptIds,
    },
    stonesCredited: input.amount,
    wentToReserve: dist.reserveDelta,
    alreadyCredited: false,
    builtTiers: dist.builtTiers,
    primaryChapterId: dist.primaryChapterId,
  };
}

export function applyReserveCatchup(
  state: SanctuaryData,
  ctx: CreditChapterContext,
): CreditStonesResult {
  if (state.reserve <= 0) return noopResult(state, false);
  const firstTarget = findFirstUnfinishedUnlocked(state, ctx.chapters);
  if (!firstTarget) return noopResult(state, false);

  const dist = distributeStones({
    state,
    amount: state.reserve,
    firstTarget,
    ctx,
    trigger: 'catchup',
  });
  const spent = state.reserve - dist.reserveDelta;
  return {
    nextState: {
      ...state,
      progress: dist.progress,
      reserve: dist.reserveDelta,
      pendingBuilds: [...state.pendingBuilds, ...dist.addedBuilds],
    },
    stonesCredited: spent,
    wentToReserve: 0,
    alreadyCredited: false,
    builtTiers: dist.builtTiers,
    primaryChapterId: dist.primaryChapterId,
  };
}

export function consumeNextPendingBuild(
  state: SanctuaryData,
  options?: { readonly skipped?: boolean },
): SanctuaryData {
  const [nextBuild, ...rest] = state.pendingBuilds;
  if (!nextBuild) return state;
  return {
    ...state,
    pendingBuilds: rest,
    buildsWatched: options?.skipped ? state.buildsWatched : state.buildsWatched + 1,
    lastBuild: nextBuild,
  };
}
