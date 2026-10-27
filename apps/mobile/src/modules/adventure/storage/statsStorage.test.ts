import { beforeEach, describe, expect, it } from 'vitest';
import type { StoragePort } from '../../../shared/storage/index.js';
import {
  getLevelStats,
  loadAdventureStats,
  recordLevelResult,
  setAdventureStatsStoragePort,
} from './statsStorage.js';

class MemoryStorage implements StoragePort {
  private map = new Map<string, string>();
  async getItem(key: string) {
    return this.map.get(key) ?? null;
  }
  async setItem(key: string, val: string) {
    this.map.set(key, val);
  }
  async removeItem(key: string) {
    this.map.delete(key);
  }
  async clear() {
    this.map.clear();
  }
}

describe('statsStorage', () => {
  let mem: MemoryStorage;

  beforeEach(() => {
    mem = new MemoryStorage();
    setAdventureStatsStoragePort(mem);
  });

  it('records failure and tracks streak and averages', async () => {
    await loadAdventureStats();
    const res1 = await recordLevelResult('level-1', {
      isVictory: false,
      movesCount: 10,
      durationMs: 20000,
    });
    expect(res1.attempts).toBe(1);
    expect(res1.victories).toBe(0);
    expect(res1.consecutiveFailures).toBe(1);
    expect(res1.averageMoves).toBe(10);
    expect(res1.averageDurationMs).toBe(20000);

    const res2 = await recordLevelResult('level-1', {
      isVictory: false,
      movesCount: 14,
      durationMs: 30000,
    });
    expect(res2.attempts).toBe(2);
    expect(res2.consecutiveFailures).toBe(2);
    expect(res2.averageMoves).toBe(12);
    expect(res2.averageDurationMs).toBe(25000);
  });

  it('resets consecutiveFailures to 0 on victory and updates bestStars', async () => {
    await loadAdventureStats();
    await recordLevelResult('level-2', {
      isVictory: false,
      movesCount: 5,
      durationMs: 10000,
    });
    expect(getLevelStats('level-2').consecutiveFailures).toBe(1);

    const winRes = await recordLevelResult('level-2', {
      isVictory: true,
      movesCount: 7,
      durationMs: 12000,
      starsEarned: 2,
    });
    expect(winRes.attempts).toBe(2);
    expect(winRes.victories).toBe(1);
    expect(winRes.consecutiveFailures).toBe(0);
    expect(winRes.bestStars).toBe(2);

    // Another win with 3 stars updates bestStars
    const win3 = await recordLevelResult('level-2', {
      isVictory: true,
      movesCount: 4,
      durationMs: 8000,
      starsEarned: 3,
    });
    expect(win3.bestStars).toBe(3);
  });

  it('migrates legacy pity timer data from fourandsquare_pity_timer_v1', async () => {
    const legacy = JSON.stringify({
      version: 1,
      data: {
        consecutiveFailures: {
          'level-3': 4,
          'level-4': 2,
        },
      },
    });
    await mem.setItem('fourandsquare_pity_timer_v1', legacy);

    const loaded = await loadAdventureStats();
    expect(loaded.levels['level-3']?.consecutiveFailures).toBe(4);
    expect(loaded.levels['level-3']?.attempts).toBe(4);
    expect(loaded.levels['level-4']?.consecutiveFailures).toBe(2);
  });
});
