import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultEconomyData, setEconomyStoragePort, useEconomyStore } from '../../economy/index.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { DEFAULT_REWARDS_DATA } from '../model/index.js';
import {
  resetRewardsPorts,
  resetRewardsStoragePort,
  setRewardsClock,
  setRewardsStoragePort,
} from '../storage/index.js';
import { useRewardsStore } from '../store/index.js';

describe('dailyGift action', () => {
  let nowMs = new Date(2026, 11, 10, 12, 0, 0, 0).getTime();
  const ecoSave = vi.fn(async () => undefined);

  beforeEach(() => {
    nowMs = new Date(2026, 11, 10, 12, 0, 0, 0).getTime();
    ecoSave.mockClear();
    setRewardsClock({ now: () => nowMs });
    setRewardsStoragePort(createMemoryStorage());
    setEconomyStoragePort({
      getItem: async () => null,
      setItem: ecoSave,
      removeItem: async () => undefined,
      clear: async () => undefined,
    });
    useEconomyStore.setState({ ...defaultEconomyData, coins: 0, isLoaded: true });
    useRewardsStore.setState({ ...DEFAULT_REWARDS_DATA, isLoaded: true });
  });

  afterEach(() => {
    resetRewardsPorts();
    resetRewardsStoragePort();
  });

  it('doubles coins and bonuses when doubled is true and blocks duplicate claims same day', async () => {
    const first = await useRewardsStore.getState().claimDailyGift({ doubled: true });
    expect(first.claimed).toBe(true);
    expect(first.coinsAdded).toBe(100);
    expect(useEconomyStore.getState().coins).toBe(100);

    const dup = await useRewardsStore.getState().claimDailyGift({ doubled: false });
    expect(dup.claimed).toBe(false);
    expect(useEconomyStore.getState().coins).toBe(100);

    // Day 2 doubled bonus (hint x1 -> x2)
    nowMs += 86_400_000;
    const day2 = await useRewardsStore.getState().claimDailyGift({ doubled: true });
    expect(day2.claimed).toBe(true);
    expect(day2.bonusAdded).toEqual({ bonusId: 'hint', count: 2 });
    expect(useEconomyStore.getState().bonusInventory.hint).toBe(2);
  });

  it('never doubles day-7 gold chest and converts it to 250 coins when all slots are full', async () => {
    const fullChest = (id: string) => ({
      id,
      kind: 'bois' as const,
      source: 'adventure' as const,
      sourceId: id,
      earnedAt: nowMs,
      startedAt: nowMs,
      durationMs: 900_000,
      readyAt: null,
    });
    useRewardsStore.setState({
      ...DEFAULT_REWARDS_DATA,
      isLoaded: true,
      dailyGift: {
        nextDayIndex: 7,
        lastClaimDayKey: null,
        lastClaimedDayIndex: null,
        lastClaimedDoubled: false,
      },
      chests: {
        ...DEFAULT_REWARDS_DATA.chests,
        slots: [fullChest('s1'), fullChest('s2'), fullChest('s3')],
        reserve: fullChest('r1'),
      },
    });
    const res = await useRewardsStore.getState().claimDailyGift({ doubled: true });
    expect(res.claimed).toBe(true);
    expect(res.doubled).toBe(false);
    expect(res.coinsAdded).toBe(250);
    expect(useEconomyStore.getState().coins).toBe(250);
  });
});
