import { create } from 'zustand';
import { DEFAULT_SANCTUARY_DATA, type SanctuaryData } from '../model/schema.js';
import type {
  CreditChapterContext,
  CreditStonesInput,
  CreditStonesResult,
} from '../services/sanctuaryCredits.js';
import { getSanctuaryChapterContext, getSanctuaryService } from '../services/sanctuaryService.js';

export interface LastCreditSummary {
  readonly targetChapterId: string | null;
  readonly stonesCredited: number;
  readonly wentToReserve: number;
  readonly fromStones: number;
  readonly toStones: number;
  readonly builtTiers: number;
  readonly tierCost: number;
}

interface SanctuaryStoreState extends SanctuaryData {
  readonly isLoaded: boolean;
  readonly lastCreditSummary: LastCreditSummary | null;
  load(): Promise<SanctuaryData>;
  awardStones(input: CreditStonesInput, ctx?: CreditChapterContext): Promise<CreditStonesResult>;
  syncReserve(ctx?: CreditChapterContext): Promise<CreditStonesResult>;
  completeNextPendingBuild(opts?: { readonly skipped?: boolean }): Promise<SanctuaryData>;
  clearLastCreditSummary(): void;
  reset(): Promise<void>;
}

function resolveNextTierCost(
  chId: string | null,
  built: number,
  ctx?: CreditChapterContext,
): number {
  if (!chId || built >= 4) return 0;
  const effectiveCtx = ctx ?? getSanctuaryChapterContext();
  return effectiveCtx.chapters.find((c) => c.id === chId)?.sanctuary.tiers[built]?.cost ?? 0;
}

function mergeCreditSummary(
  prevSum: LastCreditSummary | null,
  next: LastCreditSummary,
): LastCreditSummary {
  if (!prevSum || prevSum.targetChapterId !== next.targetChapterId) return next;
  return {
    ...next,
    fromStones: prevSum.fromStones,
    stonesCredited: prevSum.stonesCredited + next.stonesCredited,
    wentToReserve: prevSum.wentToReserve + next.wentToReserve,
    tierCost: next.tierCost > 0 ? next.tierCost : prevSum.tierCost,
  };
}

function buildCreditSummary(
  prev: SanctuaryData,
  res: CreditStonesResult,
  ctx?: CreditChapterContext,
  prevSum: LastCreditSummary | null = null,
): LastCreditSummary {
  const chId = res.primaryChapterId;
  const nextProg = chId ? res.nextState.progress[chId] : undefined;
  const built = nextProg?.builtTiers ?? 0;
  return mergeCreditSummary(prevSum, {
    targetChapterId: chId,
    stonesCredited: res.stonesCredited,
    wentToReserve: res.wentToReserve,
    fromStones: chId ? (prev.progress[chId]?.stones ?? 0) : 0,
    toStones: nextProg?.stones ?? 0,
    builtTiers: built,
    tierCost: resolveNextTierCost(chId, built, ctx),
  });
}

function makeAwardAndSync(
  set: (p: Partial<SanctuaryStoreState>) => void,
  get: () => SanctuaryStoreState,
) {
  return {
    async awardStones(input: CreditStonesInput, ctx?: CreditChapterContext) {
      const prevSnapshot = get();
      const result = await getSanctuaryService().awardStones(input, ctx);
      if (result.stonesCredited > 0) {
        set({
          ...result.nextState,
          isLoaded: true,
          lastCreditSummary: buildCreditSummary(prevSnapshot, result, ctx, get().lastCreditSummary),
        });
      }
      return result;
    },
    async syncReserve(ctx?: CreditChapterContext) {
      const result = await getSanctuaryService().syncReserve(ctx);
      if (result.stonesCredited > 0) set({ ...result.nextState, isLoaded: true });
      return result;
    },
  };
}

export const useSanctuaryStore = create<SanctuaryStoreState>((set, get) => ({
  ...DEFAULT_SANCTUARY_DATA,
  isLoaded: false,
  lastCreditSummary: null,
  async load() {
    const data = await getSanctuaryService().load();
    set({ ...data, isLoaded: true });
    return data;
  },
  ...makeAwardAndSync(set, get),
  async completeNextPendingBuild(opts) {
    const next = await getSanctuaryService().completeNextPendingBuild(opts);
    set({ ...next, isLoaded: true, lastCreditSummary: null });
    return next;
  },
  clearLastCreditSummary() {
    set({ lastCreditSummary: null });
  },
  async reset() {
    await getSanctuaryService().reset();
    set({ ...DEFAULT_SANCTUARY_DATA, isLoaded: true, lastCreditSummary: null });
  },
}));
