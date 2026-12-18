import { create } from 'zustand';
import type { DiscoveryId } from '../config/discoveryConfig.js';
import {
  createInitialDiscoveryData,
  type ActiveDiscovery,
  type DiscoveryData,
  type DiscoveryMeta,
  type DiscoveryTakeContext,
} from '../model/schema.js';
import { getDiscoveryService } from '../services/discoveryService.js';

export interface DiscoveryStoreState {
  readonly data: DiscoveryData;
  readonly isLoaded: boolean;
  readonly shownThisSession: number;
  readonly activeDiscovery: ActiveDiscovery | null;
  readonly isImpactReady: boolean;
  load(): Promise<DiscoveryData>;
  enqueue(id: DiscoveryId, meta?: DiscoveryMeta): Promise<void>;
  takeNext(context: DiscoveryTakeContext): Promise<ActiveDiscovery | null>;
  markSeen(ids: readonly DiscoveryId[]): Promise<void>;
  setImpactReady(ready: boolean): void;
  dismissActive(): void;
  reset(): Promise<void>;
}

function syncFields(data: DiscoveryData) {
  return {
    data,
    isLoaded: true,
    shownThisSession: getDiscoveryService().getSessionState().shownThisSession,
  };
}

type SetDiscovery = (
  fn: Partial<DiscoveryStoreState> | ((state: DiscoveryStoreState) => Partial<DiscoveryStoreState>),
) => void;

function buildTakeAndMarkActions(set: SetDiscovery) {
  return {
    takeNext: async (context: DiscoveryTakeContext) => {
      const res = await getDiscoveryService().takeNextDiscovery(context);
      set((state) => ({
        ...syncFields(res.data),
        activeDiscovery: res.next ?? state.activeDiscovery,
        isImpactReady: res.next ? false : state.isImpactReady,
      }));
      return res.next;
    },
    markSeen: async (ids: readonly DiscoveryId[]) => {
      const data = await getDiscoveryService().markSeen(ids);
      set((state) => {
        const cleared = Boolean(state.activeDiscovery && ids.includes(state.activeDiscovery.id));
        return {
          ...syncFields(data),
          activeDiscovery: cleared ? null : state.activeDiscovery,
          isImpactReady: cleared ? false : state.isImpactReady,
        };
      });
    },
  };
}

function buildStoreActions(
  set: SetDiscovery,
): Omit<
  DiscoveryStoreState,
  'data' | 'isLoaded' | 'shownThisSession' | 'activeDiscovery' | 'isImpactReady'
> {
  return {
    load: async () => {
      const data = await getDiscoveryService().load();
      set(syncFields(data));
      return data;
    },
    enqueue: async (id, meta) => {
      const data = await getDiscoveryService().enqueueDiscovery(id, meta);
      set(syncFields(data));
    },
    ...buildTakeAndMarkActions(set),
    setImpactReady: (ready) => set({ isImpactReady: ready }),
    dismissActive: () => set({ activeDiscovery: null, isImpactReady: false }),
    reset: async () => {
      await getDiscoveryService().reset();
      const data = await getDiscoveryService().load();
      set({ ...syncFields(data), activeDiscovery: null, isImpactReady: false });
    },
  };
}

export const useDiscoveryStore = create<DiscoveryStoreState>((set) => ({
  data: createInitialDiscoveryData(),
  isLoaded: false,
  shownThisSession: 0,
  activeDiscovery: null,
  isImpactReady: false,
  ...buildStoreActions(set),
}));
