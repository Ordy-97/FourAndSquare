import { describe, expect, it } from 'vitest';
import type { FeatureFlagName } from '../../../shared/config/index.js';
import { createInitialDiscoveryData } from '../model/schema.js';
import {
  INITIAL_DISCOVERY_SESSION,
  enqueueDiscoveryInState,
  markDiscoveriesSeenInState,
  takeNextDiscoveryInState,
} from './discoveryArbiter.js';

function makeFlags(enabled: readonly FeatureFlagName[]) {
  const set = new Set(enabled);
  return (flag: FeatureFlagName) => set.has(flag);
}

const ALL_FLAGS = makeFlags([
  'discovery',
  'motifs',
  'sanctuaries',
  'dailyPlus',
  'squareSizes',
  'account',
  'league',
  'expeditions',
  'cosmetics',
]);

describe('discoveryArbiter pure rules', () => {
  it('ignores enqueue when discovery flag or owning lot flag is disabled', () => {
    const offAll = makeFlags(['sanctuaries', 'motifs']);
    const d1 = enqueueDiscoveryInState({
      data: createInitialDiscoveryData(),
      id: 'firstStone',
      isFlagEnabled: offAll,
    });
    expect(d1.queue).toEqual([]);

    const offLot = makeFlags(['discovery', 'motifs']);
    const d2 = enqueueDiscoveryInState({
      data: createInitialDiscoveryData(),
      id: 'firstStone',
      isFlagEnabled: offLot,
    });
    expect(d2.queue).toEqual([]);
  });

  it('never triggers two discoveries in the same end-of-match sequence and preserves FIFO queue', () => {
    let data = createInitialDiscoveryData();
    data = enqueueDiscoveryInState({ data, id: 'firstStone', isFlagEnabled: ALL_FLAGS });
    data = enqueueDiscoveryInState({ data, id: 'firstMotif', isFlagEnabled: ALL_FLAGS });

    const first = takeNextDiscoveryInState({
      data,
      session: INITIAL_DISCOVERY_SESSION,
      context: { surface: 'endGame', endGameId: 'match-1' },
      nowMs: 1000,
      isFlagEnabled: ALL_FLAGS,
    });
    expect(first.next?.id).toBe('firstStone');
    expect(first.data.seen.firstStone).toBe(1000);
    expect(first.data.queue).toEqual(['firstMotif']);

    // Second call for same match MUST return null
    const secondSameMatch = takeNextDiscoveryInState({
      data: first.data,
      session: first.session,
      context: { surface: 'endGame', endGameId: 'match-1' },
      nowMs: 1500,
      isFlagEnabled: ALL_FLAGS,
    });
    expect(secondSameMatch.next).toBeNull();
    expect(secondSameMatch.data.queue).toEqual(['firstMotif']);

    // Next match plays the waiting discovery
    const nextMatch = takeNextDiscoveryInState({
      data: secondSameMatch.data,
      session: secondSameMatch.session,
      context: { surface: 'endGame', endGameId: 'match-2' },
      nowMs: 2000,
      isFlagEnabled: ALL_FLAGS,
    });
    expect(nextMatch.next?.id).toBe('firstMotif');
  });

  it('caps discoveries to at most 2 per session while keeping the remaining item queued', () => {
    let data = createInitialDiscoveryData();
    data = enqueueDiscoveryInState({ data, id: 'sanctuaryGhost', isFlagEnabled: ALL_FLAGS });
    data = enqueueDiscoveryInState({ data, id: 'firstStone', isFlagEnabled: ALL_FLAGS });
    data = enqueueDiscoveryInState({ data, id: 'firstMotif', isFlagEnabled: ALL_FLAGS });

    const r1 = takeNextDiscoveryInState({
      data,
      session: INITIAL_DISCOVERY_SESSION,
      context: { surface: 'map' },
      nowMs: 100,
      isFlagEnabled: ALL_FLAGS,
    });
    expect(r1.next?.id).toBe('sanctuaryGhost');

    const r2 = takeNextDiscoveryInState({
      data: r1.data,
      session: r1.session,
      context: { surface: 'endGame', endGameId: 'm1' },
      nowMs: 200,
      isFlagEnabled: ALL_FLAGS,
    });
    expect(r2.next?.id).toBe('firstStone');

    const r3 = takeNextDiscoveryInState({
      data: r2.data,
      session: r2.session,
      context: { surface: 'endGame', endGameId: 'm2' },
      nowMs: 300,
      isFlagEnabled: ALL_FLAGS,
    });
    expect(r3.next).toBeNull();
    expect(r3.data.queue).toEqual(['firstMotif']);
  });

  it('blocks any discovery on a level that opens the New Objective / New Rule sheet', () => {
    let data = createInitialDiscoveryData();
    data = enqueueDiscoveryInState({ data, id: 'starSlots', isFlagEnabled: ALL_FLAGS });
    data = enqueueDiscoveryInState({ data, id: 'firstMotif', isFlagEnabled: ALL_FLAGS });

    const blockedModal = takeNextDiscoveryInState({
      data,
      session: INITIAL_DISCOVERY_SESSION,
      context: { surface: 'levelModal', opensNewObjectiveSheet: true },
      nowMs: 500,
      isFlagEnabled: ALL_FLAGS,
    });
    expect(blockedModal.next).toBeNull();
    expect(blockedModal.data.queue).toEqual(['starSlots', 'firstMotif']);

    const blockedEndGame = takeNextDiscoveryInState({
      data,
      session: INITIAL_DISCOVERY_SESSION,
      context: { surface: 'endGame', endGameId: 'lvl-9', opensNewObjectiveSheet: true },
      nowMs: 600,
      isFlagEnabled: ALL_FLAGS,
    });
    expect(blockedEndGame.next).toBeNull();
    expect(blockedEndGame.data.queue).toEqual(['starSlots', 'firstMotif']);
  });

  it('marks reserve catchup discoveries seen and strips them from queue', () => {
    let data = createInitialDiscoveryData();
    data = enqueueDiscoveryInState({ data, id: 'sanctuaryGhost', isFlagEnabled: ALL_FLAGS });
    data = enqueueDiscoveryInState({ data, id: 'firstMotif', isFlagEnabled: ALL_FLAGS });

    const updated = markDiscoveriesSeenInState(
      data,
      ['sanctuaryGhost', 'firstStone', 'firstTier'],
      999,
    );
    expect(updated.seen).toEqual({ sanctuaryGhost: 999, firstStone: 999, firstTier: 999 });
    expect(updated.queue).toEqual(['firstMotif']);
  });
});
