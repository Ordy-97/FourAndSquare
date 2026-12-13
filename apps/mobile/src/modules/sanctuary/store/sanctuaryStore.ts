import { create } from 'zustand';
import { DEFAULT_SANCTUARY_DATA, type SanctuaryData } from '../model/schema.js';
import type {
  CreditChapterContext,
  CreditStonesInput,
  CreditStonesResult,
} from '../services/sanctuaryCredits.js';
import { getSanctuaryService } from '../services/sanctuaryService.js';

interface SanctuaryStoreState extends SanctuaryData {
  readonly isLoaded: boolean;
  load(): Promise<SanctuaryData>;
  awardStones(input: CreditStonesInput, ctx?: CreditChapterContext): Promise<CreditStonesResult>;
  syncReserve(ctx?: CreditChapterContext): Promise<CreditStonesResult>;
  completeNextPendingBuild(opts?: { readonly skipped?: boolean }): Promise<SanctuaryData>;
  reset(): Promise<void>;
}

export const useSanctuaryStore = create<SanctuaryStoreState>((set) => ({
  ...DEFAULT_SANCTUARY_DATA,
  isLoaded: false,

  async load() {
    const data = await getSanctuaryService().load();
    set({ ...data, isLoaded: true });
    return data;
  },

  async awardStones(input, ctx) {
    const result = await getSanctuaryService().awardStones(input, ctx);
    if (result.stonesCredited > 0) {
      set({ ...result.nextState, isLoaded: true });
    }
    return result;
  },

  async syncReserve(ctx) {
    const result = await getSanctuaryService().syncReserve(ctx);
    if (result.stonesCredited > 0) {
      set({ ...result.nextState, isLoaded: true });
    }
    return result;
  },

  async completeNextPendingBuild(opts) {
    const next = await getSanctuaryService().completeNextPendingBuild(opts);
    set({ ...next, isLoaded: true });
    return next;
  },

  async reset() {
    await getSanctuaryService().reset();
    set({ ...DEFAULT_SANCTUARY_DATA, isLoaded: true });
  },
}));
