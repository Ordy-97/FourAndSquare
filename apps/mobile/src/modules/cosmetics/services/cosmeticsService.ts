import { analyticsService } from '../../../services/analyticsService.js';
import { systemClockPort, type ClockPort } from '../../../shared/lib/ports/index.js';
import type { VersionedStorage } from '../../../shared/storage/index.js';
import { findCatalogItem, getCosmeticCatalog } from '../data/catalogLoader.js';
import type {
  CosmeticCatalogItem,
  CosmeticEquipSlot,
  CosmeticsData,
  CosmeticType,
  OwnedCatalogItem,
} from '../model/schema.js';
import { getCosmeticsStorage } from '../storage/cosmeticsStorage.js';
import {
  equipCosmeticInState,
  grantCosmeticInState,
  listOwnedInState,
  unequipCosmeticInState,
  type EquipCosmeticResult,
} from './cosmeticsState.js';

export interface CosmeticsServiceOptions {
  readonly storage?: VersionedStorage<CosmeticsData>;
  readonly clock?: ClockPort;
  readonly catalog?: readonly CosmeticCatalogItem[];
  readonly trackAnalytics?: boolean;
}

export type GrantCosmeticResult =
  | { readonly ok: true; readonly isNew: boolean; readonly state: CosmeticsData }
  | {
      readonly ok: false;
      readonly isNew: false;
      readonly reason: 'unknown_item';
      readonly state: CosmeticsData;
    };

export interface CosmeticsService {
  load(): Promise<CosmeticsData>;
  grantCosmetic(id: string, source: string): Promise<GrantCosmeticResult>;
  equip(slot: CosmeticEquipSlot, id: string | null): Promise<EquipCosmeticResult>;
  unequip(slot: CosmeticEquipSlot, id?: string): Promise<CosmeticsData>;
  listOwned(type?: CosmeticType): Promise<readonly OwnedCatalogItem[]>;
  getCatalog(): readonly CosmeticCatalogItem[];
  getCatalogItem(id: string): CosmeticCatalogItem | undefined;
}

interface ResolvedDeps {
  readonly getStorage: () => VersionedStorage<CosmeticsData>;
  readonly clock: ClockPort;
  readonly catalog: readonly CosmeticCatalogItem[];
  readonly shouldTrack: boolean;
}

async function performGrant(
  deps: ResolvedDeps,
  id: string,
  source: string,
): Promise<GrantCosmeticResult> {
  const state = await deps.getStorage().load();
  const item = findCatalogItem(id, deps.catalog);
  if (!item) return { ok: false, isNew: false, reason: 'unknown_item', state };
  const granted = grantCosmeticInState(state, id, source, deps.clock.now());
  if (granted.isNew) {
    await deps.getStorage().save(granted.state);
    if (deps.shouldTrack) {
      analyticsService.track({
        eventName: 'cosmetic_granted',
        properties: { item_id: id, type: item.type, source },
      });
    }
  }
  return { ok: true, isNew: granted.isNew, state: granted.state };
}

async function performEquip(
  deps: ResolvedDeps,
  slot: CosmeticEquipSlot,
  id: string | null,
): Promise<EquipCosmeticResult> {
  const state = await deps.getStorage().load();
  const result = equipCosmeticInState(state, slot, id, deps.catalog);
  if (result.ok) {
    await deps.getStorage().save(result.state);
    const item = id ? findCatalogItem(id, deps.catalog) : undefined;
    if (deps.shouldTrack && item) {
      analyticsService.track({
        eventName: 'cosmetic_equipped',
        properties: { item_id: item.id, type: item.type, source: slot },
      });
    }
  }
  return result;
}

export function createCosmeticsService(options: CosmeticsServiceOptions = {}): CosmeticsService {
  const deps: ResolvedDeps = {
    getStorage: () => options.storage ?? getCosmeticsStorage(),
    clock: options.clock ?? systemClockPort,
    catalog: options.catalog ?? getCosmeticCatalog(),
    shouldTrack: options.trackAnalytics ?? true,
  };

  return {
    load: () => deps.getStorage().load(),
    grantCosmetic: (id, source) => performGrant(deps, id, source),
    equip: (slot, id) => performEquip(deps, slot, id),
    unequip: async (slot, id) => {
      const next = unequipCosmeticInState(await deps.getStorage().load(), slot, id);
      await deps.getStorage().save(next);
      return next;
    },
    listOwned: async (type) => listOwnedInState(await deps.getStorage().load(), deps.catalog, type),
    getCatalog: () => deps.catalog,
    getCatalogItem: (id) => findCatalogItem(id, deps.catalog),
  };
}

let defaultService: CosmeticsService | null = null;

export function getCosmeticsService(): CosmeticsService {
  if (!defaultService) {
    defaultService = createCosmeticsService();
  }
  return defaultService;
}
