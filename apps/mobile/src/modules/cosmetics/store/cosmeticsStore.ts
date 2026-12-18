import { create } from 'zustand';
import { setActiveMascotAccessory } from '../../../shared/ui/index.js';
import { findCatalogItem } from '../data/catalogLoader.js';
import { getCosmeticArtUrl } from '../data/cosmeticAssets.js';
import {
  DEFAULT_COSMETICS_DATA,
  type CosmeticCatalogItem,
  type CosmeticEquipSlot,
  type CosmeticsData,
  type CosmeticType,
} from '../model/schema.js';
import { syncEquippedCosmeticsToCloud } from '../services/cosmeticsCloudSync.js';
import { getCosmeticsService } from '../services/cosmeticsService.js';
import type { EquipFailureReason } from '../services/cosmeticsState.js';

const TYPE_TO_SLOT: Readonly<Record<CosmeticType, CosmeticEquipSlot>> = {
  badge: 'badges',
  frame: 'frame',
  title: 'title',
  gridTheme: 'gridTheme',
  pawnSkin: 'pawnSkin',
  mascotAccessory: 'mascot',
  avatar: 'avatar',
};

function syncMascotAccessoryBridge(data: CosmeticsData): void {
  const activeId = data.equipped.mascot[data.equipped.mascot.length - 1];
  const item = activeId ? findCatalogItem(activeId) : undefined;
  const url = item ? getCosmeticArtUrl(item.asset) : '';
  setActiveMascotAccessory(item && url ? { id: item.id, assetUrl: url } : null);
}

export interface CosmeticsStoreState {
  readonly data: CosmeticsData;
  readonly isLoaded: boolean;
  load: () => Promise<void>;
  toggleEquip: (
    item: CosmeticCatalogItem,
    cloudUserId?: string | null,
  ) => Promise<{ readonly ok: boolean; readonly reason?: EquipFailureReason }>;
  grant: (id: string, source: string) => Promise<void>;
  reset: () => void;
}

export function isItemEquipped(data: CosmeticsData, item: CosmeticCatalogItem): boolean {
  const slot = TYPE_TO_SLOT[item.type];
  if (slot === 'badges') return data.equipped.badges.includes(item.id);
  if (slot === 'mascot') return data.equipped.mascot.includes(item.id);
  return data.equipped[slot] === item.id;
}

export const useCosmeticsStore = create<CosmeticsStoreState>((set, get) => ({
  data: DEFAULT_COSMETICS_DATA,
  isLoaded: false,

  load: async () => {
    const data = await getCosmeticsService().load();
    syncMascotAccessoryBridge(data);
    set({ data, isLoaded: true });
  },

  toggleEquip: async (item, cloudUserId) => {
    const svc = getCosmeticsService();
    const current = get().isLoaded ? get().data : await svc.load();
    const slot = TYPE_TO_SLOT[item.type];
    if (isItemEquipped(current, item)) {
      const next = await svc.unequip(slot, item.id);
      syncMascotAccessoryBridge(next);
      set({ data: next, isLoaded: true });
      void syncEquippedCosmeticsToCloud(cloudUserId, next.equipped);
      return { ok: true };
    }
    const res = await svc.equip(slot, item.id);
    syncMascotAccessoryBridge(res.state);
    set({ data: res.state, isLoaded: true });
    if (res.ok) {
      void syncEquippedCosmeticsToCloud(cloudUserId, res.state.equipped);
      return { ok: true };
    }
    return { ok: false, reason: res.reason };
  },

  grant: async (id, source) => {
    const res = await getCosmeticsService().grantCosmetic(id, source);
    syncMascotAccessoryBridge(res.state);
    set({ data: res.state, isLoaded: true });
  },

  reset: () => {
    setActiveMascotAccessory(null);
    set({ data: DEFAULT_COSMETICS_DATA, isLoaded: false });
  },
}));
