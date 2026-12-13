import { create } from 'zustand';
import type { DetectedMotif } from '@fourandsquare/game-core';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { DEFAULT_MOTIFS_DATA, type MotifsData } from '../model/schema.js';
import { getMotifsService, type RecordMotifMeta } from '../services/motifsService.js';
import type { RecordGameMotifsOutcome } from '../services/motifsState.js';

export interface MotifsStoreState {
  readonly data: MotifsData;
  readonly isLoaded: boolean;
  load(): Promise<MotifsData>;
  recordMatchMotifs(
    detected: readonly DetectedMotif[],
    attemptId: string,
    meta?: RecordMotifMeta,
  ): Promise<RecordGameMotifsOutcome>;
  reset(): Promise<void>;
}

export const useMotifsStore = create<MotifsStoreState>((set, get) => ({
  data: DEFAULT_MOTIFS_DATA,
  isLoaded: false,
  load: async () => {
    if (!isFeatureEnabled('motifs')) {
      set({ data: DEFAULT_MOTIFS_DATA, isLoaded: true });
      return DEFAULT_MOTIFS_DATA;
    }
    const loaded = await getMotifsService().load();
    set({ data: loaded, isLoaded: true });
    return loaded;
  },
  recordMatchMotifs: async (detected, attemptId, meta) => {
    if (!isFeatureEnabled('motifs')) {
      return {
        alreadyCredited: false,
        nextState: get().data,
        tierUps: [],
        newlyDiscovered: [],
      };
    }
    const outcome = await getMotifsService().recordGameMotifs(detected, attemptId, meta);
    if (!outcome.alreadyCredited) {
      set({ data: outcome.nextState, isLoaded: true });
    }
    return outcome;
  },
  reset: async () => {
    if (isFeatureEnabled('motifs')) {
      await getMotifsService().reset();
    }
    set({ data: DEFAULT_MOTIFS_DATA, isLoaded: true });
  },
}));
