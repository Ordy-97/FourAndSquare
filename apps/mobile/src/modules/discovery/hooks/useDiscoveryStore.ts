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
  load(): Promise<DiscoveryData>;
  enqueue(id: DiscoveryId, meta?: DiscoveryMeta): Promise<void>;
  takeNext(context: DiscoveryTakeContext): Promise<ActiveDiscovery | null>;
  markSeen(ids: readonly DiscoveryId[]): Promise<void>;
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

export const useDiscoveryStore = create<DiscoveryStoreState>((set) => ({
  data: createInitialDiscoveryData(),
  isLoaded: false,
  shownThisSession: 0,
  activeDiscovery: null,
  async load() {
    const data = await getDiscoveryService().load();
    set(syncFields(data));
    return data;
  },
  async enqueue(id, meta) {
    const data = await getDiscoveryService().enqueueDiscovery(id, meta);
    set(syncFields(data));
  },
  async takeNext(context) {
    const res = await getDiscoveryService().takeNextDiscovery(context);
    set((state) => ({
      ...syncFields(res.data),
      activeDiscovery: res.next ?? state.activeDiscovery,
    }));
    return res.next;
  },
  async markSeen(ids) {
    const data = await getDiscoveryService().markSeen(ids);
    set((state) => ({
      ...syncFields(data),
      activeDiscovery:
        state.activeDiscovery && ids.includes(state.activeDiscovery.id)
          ? null
          : state.activeDiscovery,
    }));
  },
  dismissActive() {
    set({ activeDiscovery: null });
  },
  async reset() {
    await getDiscoveryService().reset();
    const data = await getDiscoveryService().load();
    set({ ...syncFields(data), activeDiscovery: null });
  },
}));
