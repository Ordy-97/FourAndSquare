import { beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultEconomyData } from '../model/index.js';
import { setEconomyStoragePort } from './economyStorage.js';
import { useEconomyStore } from './economyStore.js';

describe('economyStore.creditReward', () => {
  const setItemSpy = vi.fn(async () => undefined);

  beforeEach(() => {
    setItemSpy.mockClear();
    setEconomyStoragePort({
      getItem: async () => null,
      setItem: setItemSpy,
      removeItem: async () => undefined,
      clear: async () => undefined,
    });
    useEconomyStore.setState({
      ...defaultEconomyData,
      coins: 40,
      lives: 4,
      lastLifeLostTimestamp: 999,
      isLoaded: true,
    });
  });

  it('persists coins, bonuses, and capped lives in a single storage write', async () => {
    const res = await useEconomyStore.getState().creditReward({
      coins: 25,
      bonuses: { hint: 2, lock: 1 },
      lives: 3,
      source: 'quest_test',
    });
    expect(res.applied).toBe(true);
    expect(setItemSpy).toHaveBeenCalledTimes(1);
    const state = useEconomyStore.getState();
    expect(state.coins).toBe(65);
    expect(state.lives).toBe(5);
    expect(state.lastLifeLostTimestamp).toBeNull();
    expect(state.bonusInventory.hint).toBe(2);
    expect(state.bonusInventory.lock).toBe(1);
  });

  it('does not write storage when reward is invalid', async () => {
    const res = await useEconomyStore.getState().creditReward({
      coins: -5,
      source: 'invalid',
    });
    expect(res.applied).toBe(false);
    expect(setItemSpy).not.toHaveBeenCalled();
    expect(useEconomyStore.getState().coins).toBe(40);
  });
});
