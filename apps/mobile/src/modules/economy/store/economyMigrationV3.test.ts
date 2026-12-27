import { beforeEach, describe, expect, it } from 'vitest';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import {
  ECONOMY_SCHEMA_VERSION,
  ECONOMY_STORAGE_KEY,
  getEconomyStorage,
  setEconomyStoragePort,
} from '../index.js';

describe('economy v2 -> v3 migration', () => {
  let memory: ReturnType<typeof createMemoryStorage>;

  beforeEach(() => {
    memory = createMemoryStorage();
    setEconomyStoragePort(memory);
  });

  it('fills slots in win -> motif -> challenge order without removing any stars', async () => {
    const v2Envelope = {
      version: 2,
      data: {
        xp: 1850,
        coins: 940,
        lives: 5,
        lastLifeLostTimestamp: null,
        completedLevels: {
          '1': { stars: 3 },
          '2': { stars: 2 },
          '6': { stars: 1 },
          '12': { stars: 0 },
          '30': { stars: 2 },
          '72': { stars: 3 },
        },
        winStreak: 2,
        arenaUnlockSeen: true,
        bonusInventory: { hint: 2, undo: 1, hourglass: 0, lock: 1, replay: 0 },
        giftedLevelsCredited: ['level-23'],
        claimedAttemptIds: ['att-1'],
        claimedChests: [1, 2],
        shopUnlocked: true,
      },
    };
    await memory.setItem(ECONOMY_STORAGE_KEY, JSON.stringify(v2Envelope));

    const loaded = await getEconomyStorage().load();
    expect(ECONOMY_SCHEMA_VERSION).toBe(4);
    expect(loaded.adRewardsClaimed).toEqual({
      defeatLifeRefundIds: [],
      doubledVictoryIds: [],
      doubledChestChapters: [],
    });
    expect(loaded.completedLevels['1']).toEqual({
      stars: 3,
      slots: { win: true, motif: true, challenge: true },
    });
    expect(loaded.completedLevels['2']).toEqual({
      stars: 2,
      slots: { win: true, motif: true, challenge: false },
    });
    expect(loaded.completedLevels['6']).toEqual({
      stars: 1,
      slots: { win: true, motif: false, challenge: false },
    });
    expect(loaded.completedLevels['12']).toEqual({
      stars: 0,
      slots: { win: false, motif: false, challenge: false },
    });
    expect(loaded.completedLevels['30']).toEqual({
      stars: 2,
      slots: { win: true, motif: true, challenge: false },
    });
    expect(loaded.completedLevels['72']).toEqual({
      stars: 3,
      slots: { win: true, motif: true, challenge: true },
    });
  });

  it('handles empty level-0 v2 save cleanly', async () => {
    await memory.setItem(
      ECONOMY_STORAGE_KEY,
      JSON.stringify({
        version: 2,
        data: {
          xp: 0,
          coins: 0,
          lives: 5,
          lastLifeLostTimestamp: null,
          completedLevels: {},
        },
      }),
    );
    const loaded = await getEconomyStorage().load();
    expect(loaded.completedLevels).toEqual({});
  });
});
