import { beforeEach, describe, expect, it } from 'vitest';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import {
  ECONOMY_STORAGE_KEY,
  getEconomyStorage,
  setEconomyClock,
  setEconomyStoragePort,
  useEconomyStore,
} from '../index.js';

describe('economy storage v2 migration and bonus store actions', () => {
  let memory: ReturnType<typeof createMemoryStorage>;

  beforeEach(() => {
    memory = createMemoryStorage();
    setEconomyStoragePort(memory);
    setEconomyClock({
      now(): number {
        return 1000000;
      },
    });
  });

  it('migrates v1 envelope data to v2 preserving existing progression', async () => {
    // Write raw v1 envelope
    const v1Data = {
      version: 1,
      data: {
        xp: 150,
        coins: 420,
        lives: 3,
        lastLifeLostTimestamp: 950000,
        completedLevels: {
          '1': { stars: 3 },
          '2': { stars: 2 },
        },
        winStreak: 4,
        arenaUnlockSeen: true,
      },
    };
    await memory.setItem(ECONOMY_STORAGE_KEY, JSON.stringify(v1Data));

    // Load via store
    await useEconomyStore.getState().load();

    const state = useEconomyStore.getState();
    expect(state.xp).toBe(150);
    expect(state.coins).toBe(420);
    expect(state.lives).toBe(3);
    expect(state.completedLevels['1']?.stars).toBe(3);
    expect(state.completedLevels['2']?.stars).toBe(2);
    expect(state.winStreak).toBe(4);
    expect(state.arenaUnlockSeen).toBe(true);
    // V2 fields populated with defaults
    expect(state.bonusInventory).toEqual({ hint: 0, undo: 0, hourglass: 0, lock: 0, replay: 0 });
    expect(state.giftedLevelsCredited).toEqual([]);
    expect(state.claimedAttemptIds).toEqual([]);
    expect(state.claimedChests).toEqual([]);
  });

  it('safely falls back to defaultEconomyData when storage contains corrupted payload', async () => {
    await memory.setItem(ECONOMY_STORAGE_KEY, 'invalid-json{{');
    const loaded = await getEconomyStorage().load();
    expect(loaded.coins).toBe(0);
    expect(loaded.lives).toBe(5);
    expect(loaded.bonusInventory.hint).toBe(0);
  });

  it('performs store operations for inventory, purchases, and gifted credits', async () => {
    const store = useEconomyStore.getState();
    await store.reset();

    // Grant bonus
    await store.grantBonus('hint', 3);
    expect(useEconomyStore.getState().bonusInventory.hint).toBe(3);

    // Consume bonus
    const consumed = await store.consumeBonus('hint', 1);
    expect(consumed).toBe(true);
    expect(useEconomyStore.getState().bonusInventory.hint).toBe(2);

    // Insufficient bonus
    const failedConsume = await store.consumeBonus('hint', 5);
    expect(failedConsume).toBe(false);
    expect(useEconomyStore.getState().bonusInventory.hint).toBe(2);

    // Purchase with insufficient coins
    const failedPurchase = await store.purchaseItem({ cost: 50, bonusId: 'undo', count: 1 });
    expect(failedPurchase).toBe(false);

    // Add coins and purchase
    await store.applyEconomyData({
      ...useEconomyStore.getState(),
      giftedLevelsCredited: [...useEconomyStore.getState().giftedLevelsCredited],
      claimedAttemptIds: [...useEconomyStore.getState().claimedAttemptIds],
      claimedChests: [...useEconomyStore.getState().claimedChests],
      coins: 100,
    });
    const successPurchase = await store.purchaseItem({ cost: 50, bonusId: 'undo', count: 1 });
    expect(successPurchase).toBe(true);
    expect(useEconomyStore.getState().coins).toBe(50);
    expect(useEconomyStore.getState().bonusInventory.undo).toBe(1);

    // Credit gifted bonuses once
    const gifted1 = await store.creditGifted('level-23', { hourglass: 2 });
    expect(gifted1).toBe(true);
    expect(useEconomyStore.getState().bonusInventory.hourglass).toBe(2);

    // Second credit refused
    const gifted2 = await store.creditGifted('level-23', { hourglass: 2 });
    expect(gifted2).toBe(false);
    expect(useEconomyStore.getState().bonusInventory.hourglass).toBe(2);
  });

  it('claims attempt rewards and chapter chests through store', async () => {
    const store = useEconomyStore.getState();
    await store.reset();

    // Claim attempt
    const claim1 = await store.claimAttempt({
      attemptId: 'att-1',
      level: { pacing: 'boss' },
      stars: 3,
      isFirstClear: true,
    });
    expect(claim1.alreadyClaimed).toBe(false);
    expect(claim1.rewardCoins).toBe(90);
    expect(useEconomyStore.getState().coins).toBe(90);

    // Duplicate attempt
    const claim2 = await store.claimAttempt({
      attemptId: 'att-1',
      level: { pacing: 'boss' },
      stars: 3,
      isFirstClear: true,
    });
    expect(claim2.alreadyClaimed).toBe(true);
    expect(claim2.rewardCoins).toBe(0);

    // Claim chapter chest
    const chestClaim = await store.claimChest(1, 25);
    expect(chestClaim).toBe(true);
    expect(useEconomyStore.getState().coins).toBe(90 + 150);
    expect(useEconomyStore.getState().bonusInventory.hint).toBe(1);
    expect(useEconomyStore.getState().claimedChests).toContain(1);
  });
});
