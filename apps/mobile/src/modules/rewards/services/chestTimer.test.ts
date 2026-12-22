import { describe, expect, it } from 'vitest';
import { MINUTE_MS } from '../config/index.js';
import { DEFAULT_CHESTS_STATE, type ChestItem, type ChestsState } from '../model/index.js';
import {
  advanceChestQueue,
  computeSpeedUpCost,
  getRemainingMs,
  isChestReady,
  reduceChestRemainingTime,
} from './chestTimer.js';

function makeChest(overrides: Partial<ChestItem> = {}): ChestItem {
  return {
    id: 'c1',
    kind: 'bois',
    source: 'adventure',
    sourceId: 's1',
    earnedAt: 1_000_000,
    startedAt: 1_000_000,
    durationMs: 15 * MINUTE_MS,
    readyAt: null,
    ...overrides,
  };
}

describe('chestTimer', () => {
  it('computes exact remaining time and handles clock going backwards', () => {
    const chest = makeChest({ startedAt: 1_000_000, durationMs: 15 * MINUTE_MS });
    expect(getRemainingMs(chest, 1_000_000 + 5 * MINUTE_MS)).toBe(10 * MINUTE_MS);
    expect(isChestReady(chest, 1_000_000 + 5 * MINUTE_MS)).toBe(false);
    // Clock moved backwards: never finishes earlier
    expect(getRemainingMs(chest, 500_000)).toBe(15 * MINUTE_MS);
    expect(isChestReady(chest, 500_000)).toBe(false);
    // Exactly at finish
    expect(getRemainingMs(chest, 1_000_000 + 15 * MINUTE_MS)).toBe(0);
    expect(isChestReady(chest, 1_000_000 + 15 * MINUTE_MS)).toBe(true);
  });

  it('advances queue automatically across a 5-hour offline gap', () => {
    const t0 = 10_000_000;
    const state: ChestsState = {
      ...DEFAULT_CHESTS_STATE,
      slots: [
        makeChest({ id: 'c1', kind: 'bois', startedAt: t0, durationMs: 15 * MINUTE_MS }),
        makeChest({ id: 'c2', kind: 'argent', startedAt: null, durationMs: 60 * MINUTE_MS }),
        makeChest({ id: 'c3', kind: 'or', startedAt: null, durationMs: 180 * MINUTE_MS }),
      ],
    };
    const after5h = advanceChestQueue(state, t0 + 300 * MINUTE_MS);
    const [s0, s1, s2] = after5h.slots;
    expect(s0 && isChestReady(s0, t0 + 300 * MINUTE_MS)).toBe(true);
    expect(s1 && isChestReady(s1, t0 + 300 * MINUTE_MS)).toBe(true);
    expect(s2 && isChestReady(s2, t0 + 300 * MINUTE_MS)).toBe(true);
    expect(s1?.startedAt).toBe(t0 + 15 * MINUTE_MS);
    expect(s2?.startedAt).toBe(t0 + 75 * MINUTE_MS);
  });

  it('computes speed-up cost rounded up to the minute and reduces remaining time', () => {
    expect(computeSpeedUpCost(0)).toBe(0);
    expect(computeSpeedUpCost(1)).toBe(1);
    expect(computeSpeedUpCost(41 * MINUTE_MS + 1000)).toBe(42);
    expect(computeSpeedUpCost(42 * MINUTE_MS)).toBe(42);

    const chest = makeChest({ startedAt: 0, durationMs: 60 * MINUTE_MS });
    const reduced = reduceChestRemainingTime(chest, 30 * MINUTE_MS, 10 * MINUTE_MS);
    expect(reduced.msSaved).toBe(30 * MINUTE_MS);
    expect(getRemainingMs(reduced.chest, 10 * MINUTE_MS)).toBe(20 * MINUTE_MS);
  });
});
