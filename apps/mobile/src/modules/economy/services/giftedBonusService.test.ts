import { describe, expect, it } from 'vitest';
import { defaultBonusInventory, defaultEconomyData } from '../model/index.js';
import { creditGiftedBonuses } from './giftedBonusService.js';

describe('giftedBonusService', () => {
  it('credits gifted bonuses on first level launch', () => {
    const initial = { ...defaultEconomyData };
    const res = creditGiftedBonuses(initial, 'level-23', { hint: 1, undo: 2 });

    expect(res.credited).toBe(true);
    expect(res.state.bonusInventory.hint).toBe(1);
    expect(res.state.bonusInventory.undo).toBe(2);
    expect(res.state.giftedLevelsCredited).toContain('level-23');
  });

  it('credits only once for the same level', () => {
    const initial = { ...defaultEconomyData };
    const res1 = creditGiftedBonuses(initial, 'level-23', { hint: 1 });
    expect(res1.credited).toBe(true);
    expect(res1.state.bonusInventory.hint).toBe(1);

    const res2 = creditGiftedBonuses(res1.state, 'level-23', { hint: 1 });
    expect(res2.credited).toBe(false);
    expect(res2.state.bonusInventory.hint).toBe(1);
  });

  it('does nothing when gifted is empty or undefined', () => {
    const initial = { ...defaultEconomyData };
    const res1 = creditGiftedBonuses(initial, 'level-1', undefined);
    expect(res1.credited).toBe(false);
    expect(res1.state.bonusInventory).toEqual(defaultBonusInventory);

    const res2 = creditGiftedBonuses(initial, 'level-2', {});
    expect(res2.credited).toBe(false);
  });
});
