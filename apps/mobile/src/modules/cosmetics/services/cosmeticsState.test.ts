import { describe, expect, it } from 'vitest';
import { parseCosmeticCatalog } from '../data/catalogLoader.js';
import { DEFAULT_COSMETICS_DATA, type CosmeticCatalogItem } from '../model/schema.js';
import {
  equipCosmeticInState,
  grantCosmeticInState,
  listOwnedInState,
  unequipCosmeticInState,
} from './cosmeticsState.js';

const CATALOG: readonly CosmeticCatalogItem[] = parseCosmeticCatalog([
  { id: 'frame-1', type: 'frame', rarity: 'rare', nameKey: 'k1', asset: 'a1', source: 's1' },
  { id: 'b-1', type: 'badge', rarity: 'common', nameKey: 'k2', asset: 'a2', source: 's2' },
  { id: 'b-2', type: 'badge', rarity: 'common', nameKey: 'k3', asset: 'a3', source: 's3' },
  { id: 'b-3', type: 'badge', rarity: 'rare', nameKey: 'k4', asset: 'a4', source: 's4' },
  { id: 'b-4', type: 'badge', rarity: 'legendary', nameKey: 'k5', asset: 'a5', source: 's5' },
  {
    id: 'hat-1',
    type: 'mascotAccessory',
    rarity: 'rare',
    nameKey: 'k6',
    asset: 'a6',
    source: 's6',
  },
]);

describe('cosmeticsState', () => {
  it('enforces ownership, type match, 3-badge limit, and unequip', () => {
    const unowned = equipCosmeticInState(DEFAULT_COSMETICS_DATA, 'frame', 'frame-1', CATALOG);
    expect(unowned).toEqual({ ok: false, reason: 'not_owned', state: DEFAULT_COSMETICS_DATA });

    let state = DEFAULT_COSMETICS_DATA;
    for (const id of ['frame-1', 'b-1', 'b-2', 'b-3', 'b-4', 'hat-1']) {
      state = grantCosmeticInState(state, id, 'test', 1000).state;
    }

    const mismatch = equipCosmeticInState(state, 'title', 'frame-1', CATALOG);
    expect(mismatch.ok).toBe(false);
    if (!mismatch.ok) expect(mismatch.reason).toBe('type_mismatch');

    state = equipCosmeticInState(state, 'frame', 'frame-1', CATALOG).state;
    state = equipCosmeticInState(state, 'badges', 'b-1', CATALOG).state;
    state = equipCosmeticInState(state, 'badges', 'b-2', CATALOG).state;
    state = equipCosmeticInState(state, 'badges', 'b-3', CATALOG).state;
    const full = equipCosmeticInState(state, 'badges', 'b-4', CATALOG);
    expect(full.ok).toBe(false);
    if (!full.ok) expect(full.reason).toBe('slot_full');

    state = equipCosmeticInState(state, 'mascot', 'hat-1', CATALOG).state;
    expect(state.equipped.mascot).toEqual(['hat-1']);

    state = unequipCosmeticInState(state, 'badges', 'b-2');
    expect(state.equipped.badges).toEqual(['b-1', 'b-3']);

    state = equipCosmeticInState(state, 'frame', null, CATALOG).state;
    expect(state.equipped.frame).toBeNull();
  });

  it('lists owned items with optional type filter', () => {
    let state = grantCosmeticInState(DEFAULT_COSMETICS_DATA, 'frame-1', 's1', 10).state;
    state = grantCosmeticInState(state, 'b-1', 's2', 20).state;

    expect(listOwnedInState(state, CATALOG).map((x) => x.item.id)).toEqual(['frame-1', 'b-1']);
    expect(listOwnedInState(state, CATALOG, 'badge').map((x) => x.item.id)).toEqual(['b-1']);
  });
});
