import { MAX_EQUIPPED_BADGES } from '../config/cosmeticsConfig.js';
import type {
  CosmeticCatalogItem,
  CosmeticEquipSlot,
  CosmeticsData,
  CosmeticType,
  EquippedCosmetics,
  OwnedCatalogItem,
} from '../model/schema.js';

export const SLOT_TO_COSMETIC_TYPE: Readonly<Record<CosmeticEquipSlot, CosmeticType>> = {
  frame: 'frame',
  title: 'title',
  badges: 'badge',
  gridTheme: 'gridTheme',
  pawnSkin: 'pawnSkin',
  mascot: 'mascotAccessory',
  avatar: 'avatar',
};

export type EquipFailureReason = 'not_owned' | 'unknown_item' | 'type_mismatch' | 'slot_full';

export type EquipCosmeticResult =
  | { readonly ok: true; readonly state: CosmeticsData }
  | { readonly ok: false; readonly reason: EquipFailureReason; readonly state: CosmeticsData };

export function grantCosmeticInState(
  state: CosmeticsData,
  id: string,
  source: string,
  nowMs: number,
): { readonly isNew: boolean; readonly state: CosmeticsData } {
  if (id in state.owned) {
    return { isNew: false, state };
  }
  return {
    isNew: true,
    state: {
      ...state,
      owned: {
        ...state.owned,
        [id]: { at: Math.max(0, Math.floor(nowMs)), source },
      },
    },
  };
}

function clearEquipSlot(equipped: EquippedCosmetics, slot: CosmeticEquipSlot): EquippedCosmetics {
  if (slot === 'badges') return { ...equipped, badges: [] };
  if (slot === 'mascot') return { ...equipped, mascot: [] };
  return { ...equipped, [slot]: null };
}

function equipBadgesSlot(state: CosmeticsData, id: string): EquipCosmeticResult {
  if (state.equipped.badges.includes(id)) {
    return { ok: true, state };
  }
  if (state.equipped.badges.length >= MAX_EQUIPPED_BADGES) {
    return { ok: false, reason: 'slot_full', state };
  }
  return {
    ok: true,
    state: {
      ...state,
      equipped: { ...state.equipped, badges: [...state.equipped.badges, id] },
    },
  };
}

function equipMascotSlot(state: CosmeticsData, id: string): EquipCosmeticResult {
  if (state.equipped.mascot.includes(id)) {
    return { ok: true, state };
  }
  return {
    ok: true,
    state: {
      ...state,
      equipped: { ...state.equipped, mascot: [...state.equipped.mascot, id] },
    },
  };
}

export function equipCosmeticInState(
  state: CosmeticsData,
  slot: CosmeticEquipSlot,
  id: string | null,
  catalog: readonly CosmeticCatalogItem[],
): EquipCosmeticResult {
  if (id === null) {
    return { ok: true, state: { ...state, equipped: clearEquipSlot(state.equipped, slot) } };
  }
  if (!(id in state.owned)) {
    return { ok: false, reason: 'not_owned', state };
  }
  const item = catalog.find((entry) => entry.id === id);
  if (!item) {
    return { ok: false, reason: 'unknown_item', state };
  }
  if (item.type !== SLOT_TO_COSMETIC_TYPE[slot]) {
    return { ok: false, reason: 'type_mismatch', state };
  }
  if (slot === 'badges') return equipBadgesSlot(state, id);
  if (slot === 'mascot') return equipMascotSlot(state, id);
  return { ok: true, state: { ...state, equipped: { ...state.equipped, [slot]: id } } };
}

export function unequipCosmeticInState(
  state: CosmeticsData,
  slot: CosmeticEquipSlot,
  id?: string,
): CosmeticsData {
  if (!id) {
    return { ...state, equipped: clearEquipSlot(state.equipped, slot) };
  }
  if (slot === 'badges') {
    return {
      ...state,
      equipped: { ...state.equipped, badges: state.equipped.badges.filter((b) => b !== id) },
    };
  }
  if (slot === 'mascot') {
    return {
      ...state,
      equipped: { ...state.equipped, mascot: state.equipped.mascot.filter((m) => m !== id) },
    };
  }
  if (state.equipped[slot] === id) {
    return { ...state, equipped: { ...state.equipped, [slot]: null } };
  }
  return state;
}

export function listOwnedInState(
  state: CosmeticsData,
  catalog: readonly CosmeticCatalogItem[],
  type?: CosmeticType,
): readonly OwnedCatalogItem[] {
  const result: OwnedCatalogItem[] = [];
  for (const item of catalog) {
    const owned = state.owned[item.id];
    if (!owned) continue;
    if (type && item.type !== type) continue;
    result.push({ item, owned });
  }
  return result;
}
