import type { SanctuaryData } from '../model/schema.js';
import {
  distributeStones,
  findFirstUnfinishedUnlocked,
  getProgress,
  type CreditChapterContext,
  type SanctuaryChapterMeta,
  type TierBuiltEvent,
} from './sanctuaryCreditsHelpers.js';

export interface ApplyReserveCatchupOptions {
  readonly chapterId?: string;
  readonly animate?: boolean;
}

function noopCatchup(state: SanctuaryData) {
  return {
    nextState: state,
    stonesCredited: 0,
    wentToReserve: 0,
    alreadyCredited: false,
    builtTiers: [] as TierBuiltEvent[],
    primaryChapterId: null,
  };
}

export function applyReserveCatchup(
  state: SanctuaryData,
  ctx: CreditChapterContext,
  options?: ApplyReserveCatchupOptions,
) {
  if (options?.chapterId) {
    return (
      applySingleChapterReserve(state, ctx, options.chapterId, options.animate ?? true) ??
      noopCatchup(state)
    );
  }
  if (state.reserve <= 0) return noopCatchup(state);
  const firstTarget = findFirstUnfinishedUnlocked(state, ctx.chapters);
  if (!firstTarget) return noopCatchup(state);

  const dist = distributeStones({
    state,
    amount: state.reserve,
    firstTarget,
    ctx,
    trigger: 'catchup',
  });
  const spent = state.reserve - dist.reserveDelta;
  const addedBuilds = options?.animate === false ? [] : dist.addedBuilds;
  return {
    nextState: {
      ...state,
      progress: dist.progress,
      reserve: dist.reserveDelta,
      pendingBuilds: [...state.pendingBuilds, ...addedBuilds],
    },
    stonesCredited: spent,
    wentToReserve: 0,
    alreadyCredited: false,
    builtTiers: dist.builtTiers,
    primaryChapterId: dist.primaryChapterId,
  };
}

export function applySingleChapterReserve(
  state: SanctuaryData,
  ctx: CreditChapterContext,
  chapterId: string,
  animate: boolean,
) {
  const chapter = ctx.chapters.find((c) => c.id === chapterId);
  const amount = state.chapterReserves[chapterId] ?? 0;
  if (!chapter || !chapter.unlocked || amount <= 0) return null;

  const dist = distributeStones({
    state,
    amount,
    firstTarget: chapter,
    ctx,
    trigger: 'catchup',
  });
  const restReserves = { ...state.chapterReserves };
  delete restReserves[chapterId];
  const addedBuilds = animate ? dist.addedBuilds : [];

  return {
    nextState: {
      ...state,
      progress: dist.progress,
      chapterReserves: restReserves,
      pendingBuilds: [...state.pendingBuilds, ...addedBuilds],
    },
    stonesCredited: amount,
    wentToReserve: 0,
    alreadyCredited: false,
    builtTiers: dist.builtTiers,
    primaryChapterId: dist.primaryChapterId,
  };
}

function sumBuiltTierCosts(chapter: SanctuaryChapterMeta, builtTiers: number): number {
  let sum = 0;
  for (let i = 0; i < builtTiers; i += 1) {
    sum += chapter.sanctuary.tiers[i]?.cost ?? 0;
  }
  return sum;
}

export function mergeMissingChapterReserves(
  state: SanctuaryData,
  computedTotals: Readonly<Record<string, number>>,
  chapters: readonly SanctuaryChapterMeta[],
): { readonly nextState: SanctuaryData; readonly creditedTotal: number } {
  const nextReserves: Record<string, number> = { ...state.chapterReserves };
  let creditedTotal = 0;

  for (const ch of chapters) {
    const target = computedTotals[ch.id] ?? 0;
    if (target <= 0) continue;
    const prog = getProgress(state, ch.id);
    const alreadyAccounted =
      sumBuiltTierCosts(ch, prog.builtTiers) + prog.stones + (nextReserves[ch.id] ?? 0);
    const missing = Math.max(0, target - alreadyAccounted);
    if (missing > 0) {
      nextReserves[ch.id] = (nextReserves[ch.id] ?? 0) + missing;
      creditedTotal += missing;
    }
  }

  if (creditedTotal === 0) return { nextState: state, creditedTotal: 0 };
  return {
    nextState: { ...state, chapterReserves: nextReserves },
    creditedTotal,
  };
}

export function hasPendingChapterReserve(
  state: Pick<SanctuaryData, 'reserve' | 'chapterReserves'>,
  ctx?: CreditChapterContext,
): boolean {
  if (state.reserve > 0) return true;
  const entries = Object.entries(state.chapterReserves);
  if (!ctx) return entries.some(([, amount]) => amount > 0);
  const unlocked = new Set(ctx.chapters.filter((c) => c.unlocked).map((c) => c.id));
  return entries.some(([id, amount]) => amount > 0 && unlocked.has(id));
}

export function resolveCatchupChapterOrder(
  ctx: CreditChapterContext,
): readonly SanctuaryChapterMeta[] {
  return [...ctx.chapters].sort((a, b) => a.number - b.number);
}

export interface AccumulatedCatchupResult {
  readonly nextState: SanctuaryData;
  readonly stonesCredited: number;
  readonly builtTiers: readonly TierBuiltEvent[];
  readonly primaryChapterId: string | null;
}
