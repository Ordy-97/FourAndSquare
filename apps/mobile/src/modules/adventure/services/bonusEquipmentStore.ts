import { create } from 'zustand';
import type { BonusId } from '@fourandsquare/game-core';
import { SHOP_UNLOCK_LEVEL, useEconomyStore } from '../../economy/index.js';
import type { AdventureLevel } from '../model/types.js';
import { getConsecutiveFailures } from '../storage/pityStorage.js';
import { loadAdventureStats } from '../storage/statsStorage.js';
import {
  getIntroBonusForLevel,
  getIntroGiftedForLevel,
  getPityBonusForLevel,
  isBonusAllowedForLevel,
} from './bonusEquipmentService.js';

export interface BonusEquipmentState {
  readonly equippedSlots: readonly [BonusId | null, BonusId | null];
  readonly pityBonusOffered: BonusId | null;
  readonly introBonusOffered: BonusId | null;
  readonly initForLevel: (level: AdventureLevel) => Promise<void>;
  readonly equipSlot: (slotIndex: 0 | 1, bonusId: BonusId | null) => void;
  readonly clear: () => void;
}

function resolveEquipmentOnIntro(
  level: AdventureLevel,
  giftedLevelsCredited: readonly string[],
): { introBonus: BonusId | null; giftedToCredit?: Partial<Record<BonusId, number>> } {
  if (giftedLevelsCredited.includes(level.id)) return { introBonus: null };
  const gifted = getIntroGiftedForLevel(level);
  const introBonus = getIntroBonusForLevel(level);
  return { introBonus, giftedToCredit: gifted };
}

interface ComputeSlotsParams {
  readonly current: readonly [BonusId | null, BonusId | null];
  readonly intro: BonusId | null;
  readonly pity: BonusId | null;
  readonly level: AdventureLevel;
  readonly inventory: Record<BonusId, number>;
}

function validateSlot(
  bonus: BonusId | null,
  level: AdventureLevel,
  inventory: Record<BonusId, number>,
): BonusId | null {
  if (!bonus || !isBonusAllowedForLevel(level.config, bonus) || (inventory[bonus] ?? 0) <= 0) {
    return null;
  }
  return bonus;
}

function computeSlots(params: ComputeSlotsParams): [BonusId | null, BonusId | null] {
  const { current, intro, pity, level, inventory } = params;
  if (level.config.bonusPolicy?.pure) return [null, null];
  if (intro) return [intro, null];
  if (pity && !current[0]) return [pity, current[1]];

  const valid0 = validateSlot(current[0], level, inventory);
  const candidate1 = current[1] !== valid0 ? current[1] : null;
  const valid1 = validateSlot(candidate1, level, inventory);
  return [valid0, valid1];
}

async function applyNoConcedeLockGuard(
  level: AdventureLevel,
  econ: ReturnType<typeof useEconomyStore.getState>,
  slots: [BonusId | null, BonusId | null],
): Promise<[BonusId | null, BonusId | null]> {
  const needsLock =
    level.config.victoryCondition === 'noConcede' &&
    (level.config.bonusPolicy?.gifted?.lock ?? 0) > 0;
  if (!needsLock) return slots;
  if ((econ.bonusInventory.lock ?? 0) <= 0) {
    await econ.grantBonus('lock', 1);
  }
  if (slots.includes('lock')) return slots;
  return slots[0] ? [slots[0], 'lock'] : ['lock', slots[1]];
}

async function runInitForLevel(
  level: AdventureLevel,
  get: () => BonusEquipmentState,
  set: (state: Partial<BonusEquipmentState>) => void,
): Promise<void> {
  const econ = useEconomyStore.getState();
  if (!econ.isShopUnlocked && level.number < SHOP_UNLOCK_LEVEL) {
    set({ equippedSlots: [null, null], pityBonusOffered: null, introBonusOffered: null });
    return;
  }
  await loadAdventureStats();
  const failures = getConsecutiveFailures(level.id);
  const pity = getPityBonusForLevel(level, failures);
  const { introBonus, giftedToCredit } = resolveEquipmentOnIntro(level, econ.giftedLevelsCredited);

  if (giftedToCredit) {
    await econ.creditGifted(level.id, giftedToCredit);
  }
  if (pity && (useEconomyStore.getState().bonusInventory[pity] ?? 0) <= 0) {
    await econ.grantBonus(pity, 1);
  }

  const latestEcon = useEconomyStore.getState();
  const baseSlots = computeSlots({
    current: get().equippedSlots,
    intro: introBonus,
    pity,
    level,
    inventory: latestEcon.bonusInventory,
  });
  const nextSlots = await applyNoConcedeLockGuard(level, latestEcon, baseSlots);
  set({
    equippedSlots: nextSlots,
    pityBonusOffered: pity,
    introBonusOffered: introBonus,
  });
}

export const useBonusEquipmentStore = create<BonusEquipmentState>((set, get) => ({
  equippedSlots: [null, null],
  pityBonusOffered: null,
  introBonusOffered: null,

  initForLevel: (level: AdventureLevel) => runInitForLevel(level, get, set),

  equipSlot: (slotIndex: 0 | 1, bonusId: BonusId | null) => {
    const [s0, s1] = get().equippedSlots;
    const nextSlots: [BonusId | null, BonusId | null] =
      slotIndex === 0
        ? [bonusId, s1 === bonusId ? null : s1]
        : [s0 === bonusId ? null : s0, bonusId];
    set({ equippedSlots: nextSlots });
  },

  clear: () =>
    set({ equippedSlots: [null, null], pityBonusOffered: null, introBonusOffered: null }),
}));
