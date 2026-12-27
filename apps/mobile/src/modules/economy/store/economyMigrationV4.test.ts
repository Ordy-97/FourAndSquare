import { beforeEach, describe, expect, it } from 'vitest';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import shopCatalog from '../../shop/data/shopCatalog.json';
import {
  ECONOMY_SCHEMA_VERSION,
  ECONOMY_STORAGE_KEY,
  REWARDS_CONFIG,
  getEconomyStorage,
  setEconomyClock,
  setEconomyStoragePort,
  useEconomyStore,
} from '../index.js';

describe('economy v4 migration and persistent ad rewards idempotency', () => {
  let memory: ReturnType<typeof createMemoryStorage>;
  let nowMs = 1_000_000;

  beforeEach(async () => {
    nowMs = 1_000_000;
    memory = createMemoryStorage();
    setEconomyStoragePort(memory);
    setEconomyClock({ now: () => nowMs });
    await useEconomyStore.getState().reset();
  });

  it('migrates v3 save to v4 preserving all fields and initializing adRewardsClaimed', async () => {
    const v3Envelope = {
      version: 3,
      data: {
        xp: 500,
        coins: 320,
        lives: 4,
        lastLifeLostTimestamp: 950_000,
        completedLevels: {
          '1': { stars: 3, slots: { win: true, motif: true, challenge: true } },
        },
        winStreak: 2,
        arenaUnlockSeen: false,
        bonusInventory: { hint: 1, undo: 0, hourglass: 0, lock: 0, replay: 0 },
        giftedLevelsCredited: ['level-23'],
        claimedAttemptIds: ['att-1'],
        claimedChests: [1],
        shopUnlocked: true,
      },
    };
    await memory.setItem(ECONOMY_STORAGE_KEY, JSON.stringify(v3Envelope));

    const loaded = await getEconomyStorage().load();
    expect(ECONOMY_SCHEMA_VERSION).toBe(4);
    expect(loaded.coins).toBe(320);
    expect(loaded.lives).toBe(4);
    expect(loaded.claimedChests).toEqual([1]);
    expect(loaded.adRewardsClaimed).toEqual({
      defeatLifeRefundIds: [],
      doubledVictoryIds: [],
      doubledChestChapters: [],
    });
  });

  it('persists ad reward claims and prevents double crediting across reloads', async () => {
    const store = useEconomyStore.getState();
    await store.applyEconomyData({
      ...useEconomyStore.getState(),
      coins: 100,
      lives: 3,
      lastLifeLostTimestamp: nowMs,
      giftedLevelsCredited: [],
      claimedAttemptIds: [],
      claimedChests: [],
      adRewardsClaimed: {
        defeatLifeRefundIds: [],
        doubledVictoryIds: [],
        doubledChestChapters: [],
      },
    });

    // 1. grantAdLife
    const life1 = await useEconomyStore.getState().grantAdLife();
    expect(life1).toEqual({ granted: true, livesAdded: 1 });
    expect(useEconomyStore.getState().lives).toBe(4);

    // 2. refundDefeatLife
    const refund1 = await useEconomyStore.getState().refundDefeatLife('def-1');
    expect(refund1).toEqual({ refunded: true, alreadyClaimed: false, livesAdded: 1 });
    expect(useEconomyStore.getState().lives).toBe(5);
    expect(useEconomyStore.getState().lastLifeLostTimestamp).toBeNull();

    // 3. doubleVictoryCoins
    const vic1 = await useEconomyStore.getState().doubleVictoryCoins('vic-1', {
      level: { pacing: 'boss' },
      stars: 2,
      isFirstClear: true,
    });
    expect(vic1).toEqual({ coinsAdded: 60, alreadyClaimed: false });
    expect(useEconomyStore.getState().coins).toBe(160);

    // 4. doubleChestCoins
    const chest1 = await useEconomyStore.getState().doubleChestCoins(1);
    expect(chest1).toEqual({
      coinsAdded: REWARDS_CONFIG.chapterChest.coins,
      alreadyClaimed: false,
    });
    expect(useEconomyStore.getState().coins).toBe(160 + REWARDS_CONFIG.chapterChest.coins);

    // Simulate reload
    useEconomyStore.setState({
      isLoaded: false,
      coins: 0,
      lives: 1,
      adRewardsClaimed: {
        defeatLifeRefundIds: [],
        doubledVictoryIds: [],
        doubledChestChapters: [],
      },
    });
    await useEconomyStore.getState().load();

    // Second calls after reload must NEVER double-credit
    const refund2 = await useEconomyStore.getState().refundDefeatLife('def-1');
    expect(refund2).toEqual({ refunded: false, alreadyClaimed: true, livesAdded: 0 });
    const vic2 = await useEconomyStore.getState().doubleVictoryCoins('vic-1', {
      level: { pacing: 'boss' },
      stars: 2,
      isFirstClear: true,
    });
    expect(vic2).toEqual({ coinsAdded: 0, alreadyClaimed: true });
    const chest2 = await useEconomyStore.getState().doubleChestCoins(1);
    expect(chest2).toEqual({ coinsAdded: 0, alreadyClaimed: true });
    expect(useEconomyStore.getState().coins).toBe(160 + REWARDS_CONFIG.chapterChest.coins);
  });

  it('keeps shop life prices unchanged at 80 and 200 coins', () => {
    const singleLife = shopCatalog.find((item) => item.id === 'life_single');
    const fullLives = shopCatalog.find((item) => item.id === 'life_full');
    expect(singleLife?.cost).toBe(80);
    expect(fullLives?.cost).toBe(200);
  });
});
