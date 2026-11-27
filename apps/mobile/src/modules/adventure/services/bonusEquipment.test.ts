import { beforeEach, describe, expect, it } from 'vitest';
import { parseLevelConfig } from '@fourandsquare/game-core';
import type { AdventureLevel } from '../model/types.js';
import { useEconomyStore } from '../../economy/index.js';
import {
  getIntroBonusForLevel,
  getPityBonusForLevel,
  isBonusAllowedForLevel,
} from './bonusEquipmentService.js';
import { useBonusEquipmentStore } from './bonusEquipmentStore.js';
import { setPityStoragePort } from '../storage/pityStorage.js';

function createMockLevel(overrides?: Partial<AdventureLevel>): AdventureLevel {
  return {
    id: 'level-1',
    number: 1,
    chapterId: 'ch1',
    nameKey: 'adventure.levels.1',
    consumesLife: true,
    showAids: false,
    pacing: 'rise',
    adaptiveStart: 2,
    tutorial: [],
    config: parseLevelConfig({
      nbRow: 4,
      nbCol: 4,
      ...(overrides?.config as object),
    }),
    ...overrides,
  };
}

describe('bonusEquipmentService', () => {
  it('identifies allowed bonuses based on bonusPolicy', () => {
    expect(isBonusAllowedForLevel(parseLevelConfig({ nbRow: 4, nbCol: 4 }), 'hint')).toBe(true);
    expect(
      isBonusAllowedForLevel(
        parseLevelConfig({ nbRow: 4, nbCol: 4, bonusPolicy: { allowed: 'none' } }),
        'hint',
      ),
    ).toBe(false);
    expect(
      isBonusAllowedForLevel(
        parseLevelConfig({ nbRow: 4, nbCol: 4, bonusPolicy: { allowed: ['hint', 'undo'] } }),
        'hint',
      ),
    ).toBe(true);
    expect(
      isBonusAllowedForLevel(
        parseLevelConfig({ nbRow: 4, nbCol: 4, bonusPolicy: { allowed: ['hint', 'undo'] } }),
        'hourglass',
      ),
    ).toBe(false);
    expect(
      isBonusAllowedForLevel(
        parseLevelConfig({ nbRow: 4, nbCol: 4, bonusPolicy: { pure: true, allowed: 'all' } }),
        'hint',
      ),
    ).toBe(false);
  });

  it('determines intro bonus for intro levels', () => {
    expect(getIntroBonusForLevel(createMockLevel({ number: 23 }))).toBe('hint');
    expect(getIntroBonusForLevel(createMockLevel({ number: 25 }))).toBe('undo');
    expect(getIntroBonusForLevel(createMockLevel({ number: 27 }))).toBe('hourglass');
    expect(getIntroBonusForLevel(createMockLevel({ number: 35 }))).toBe('lock');
    expect(getIntroBonusForLevel(createMockLevel({ number: 44 }))).toBe('replay');
    expect(getIntroBonusForLevel(createMockLevel({ number: 10 }))).toBeNull();
  });

  it('evaluates pity bonus offer when failures >= 3', () => {
    const puzzleLvl = createMockLevel({ pacing: 'puzzle' });
    expect(getPityBonusForLevel(puzzleLvl, 2)).toBeNull();
    expect(getPityBonusForLevel(puzzleLvl, 3)).toBe('hint');

    const pureLvl = createMockLevel({
      config: parseLevelConfig({
        nbRow: 5,
        nbCol: 5,
        bonusPolicy: { pure: true, allowed: 'none' },
      }),
    });
    expect(getPityBonusForLevel(pureLvl, 4)).toBeNull();
  });
});

describe('useBonusEquipmentStore', () => {
  beforeEach(async () => {
    useBonusEquipmentStore.getState().clear();
    await useEconomyStore.getState().reset();
    setPityStoragePort({
      getItem: async () => null,
      setItem: async () => {},
      removeItem: async () => {},
      clear: async () => {},
    });
  });

  it('equips and swaps slots cleanly', () => {
    const store = useBonusEquipmentStore.getState();
    store.equipSlot(0, 'hint');
    expect(useBonusEquipmentStore.getState().equippedSlots).toEqual(['hint', null]);

    store.equipSlot(1, 'undo');
    expect(useBonusEquipmentStore.getState().equippedSlots).toEqual(['hint', 'undo']);

    store.equipSlot(0, 'undo');
    expect(useBonusEquipmentStore.getState().equippedSlots).toEqual(['undo', null]);
  });

  it('auto-equips and credits intro bonus on intro level', async () => {
    const introLvl = createMockLevel({
      id: 'level-23',
      number: 23,
      config: parseLevelConfig({
        nbRow: 5,
        nbCol: 5,
        bonusPolicy: { allowed: 'all', gifted: { hint: 3 } },
      }),
    });
    await useBonusEquipmentStore.getState().initForLevel(introLvl);

    expect(useBonusEquipmentStore.getState().equippedSlots[0]).toBe('hint');
    expect(useBonusEquipmentStore.getState().introBonusOffered).toBe('hint');
    expect(useEconomyStore.getState().bonusInventory.hint).toBe(3);
    expect(useEconomyStore.getState().giftedLevelsCredited).toContain('level-23');
  });

  it('resets slots to null for pure level', async () => {
    useBonusEquipmentStore.getState().equipSlot(0, 'hint');
    const pureLvl = createMockLevel({
      config: parseLevelConfig({
        nbRow: 5,
        nbCol: 5,
        bonusPolicy: { pure: true, allowed: 'none' },
      }),
    });
    await useBonusEquipmentStore.getState().initForLevel(pureLvl);
    expect(useBonusEquipmentStore.getState().equippedSlots).toEqual([null, null]);
  });

  it('clears slots and skips bonus init before level 18 when shop is locked', async () => {
    useBonusEquipmentStore.getState().equipSlot(0, 'hint');
    const earlyLvl = createMockLevel({ id: 'level-17', number: 17 });
    await useBonusEquipmentStore.getState().initForLevel(earlyLvl);

    expect(useBonusEquipmentStore.getState().equippedSlots).toEqual([null, null]);
    expect(useBonusEquipmentStore.getState().pityBonusOffered).toBeNull();
    expect(useBonusEquipmentStore.getState().introBonusOffered).toBeNull();
  });
});
