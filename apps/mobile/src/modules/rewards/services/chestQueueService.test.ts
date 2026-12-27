import { describe, expect, it } from 'vitest';
import { DEFAULT_CHESTS_STATE, type ChestsState } from '../model/index.js';
import { enqueueChest, removeOpenedChest } from './chestQueueService.js';
import { resolveAdventureChestDrop } from './chestSources.js';

describe('chestQueueService & chestSources', () => {
  it('fills 3 active slots + 1 reserve, rejects full, and converts day-7 gold chest to 250 coins', () => {
    let state: ChestsState = DEFAULT_CHESTS_STATE;
    const t0 = 1_000;
    const r1 = enqueueChest(state, {
      kind: 'bois',
      source: 'adventure',
      sourceId: 'a1',
      nowMs: t0,
    });
    expect(r1.result.earned).toBe(true);
    expect(r1.chests.slots[0]?.startedAt).toBe(t0);
    state = r1.chests;

    const r2 = enqueueChest(state, {
      kind: 'argent',
      source: 'adventure',
      sourceId: 'a2',
      nowMs: t0,
    });
    state = r2.chests;
    expect(state.slots[1]?.startedAt).toBeNull();

    const r3 = enqueueChest(state, {
      kind: 'bois',
      source: 'adventure',
      sourceId: 'a3',
      nowMs: t0,
    });
    state = r3.chests;
    expect(state.slots.length).toBe(3);

    const r4 = enqueueChest(state, { kind: 'or', source: 'adventure', sourceId: 'a4', nowMs: t0 });
    expect(r4.result).toMatchObject({ earned: true, inReserve: true });
    state = r4.chests;

    const dup = enqueueChest(state, {
      kind: 'bois',
      source: 'adventure',
      sourceId: 'a1',
      nowMs: t0,
    });
    expect(dup.result).toEqual({ earned: false, reason: 'duplicate' });

    const full = enqueueChest(state, {
      kind: 'bois',
      source: 'adventure',
      sourceId: 'a5',
      nowMs: t0,
    });
    expect(full.result).toEqual({ earned: false, reason: 'full' });

    const converted = enqueueChest(state, {
      kind: 'or',
      source: 'dailyGift',
      sourceId: 'dg-7',
      nowMs: t0,
    });
    expect(converted.result).toEqual({ earned: false, reason: 'full', convertedToCoins: 250 });

    const openedId = state.slots[0]?.id ?? '';
    const afterOpen = removeOpenedChest(
      state,
      openedId,
      {
        chestId: openedId,
        kind: 'bois',
        openedAt: t0,
        contents: { coins: 25, bonuses: {}, lives: 0, frameId: null, frameFallbackCoins: 0 },
      },
      t0,
    );
    expect(afterOpen.slots.length).toBe(3);
    expect(afterOpen.reserve).toBeNull();
    expect(afterOpen.slots[0]?.id).toBe(r2.chests.slots[1]?.id);
    expect(afterOpen.slots[0]?.startedAt).toBe(t0);
  });

  it('resolves rarest adventure drop (or > argent > bois)', () => {
    expect(resolveAdventureChestDrop({ pacing: 'boss', starsEarned: 3, isFirstWin: true })).toEqual(
      {
        kind: 'or',
        reason: 'boss',
      },
    );
    expect(
      resolveAdventureChestDrop({ pacing: 'normal', starsEarned: 3, isFirstWin: true }),
    ).toEqual({
      kind: 'argent',
      reason: 'threeStarsFirstTry',
    });
    expect(
      resolveAdventureChestDrop({ pacing: 'normal', starsEarned: 3, isFirstWin: false }),
    ).toEqual({
      kind: 'bois',
      reason: 'victory',
    });
    expect(
      resolveAdventureChestDrop({ pacing: 'normal', starsEarned: 2, isFirstWin: true }),
    ).toEqual({
      kind: 'bois',
      reason: 'victory',
    });
  });
});
