import { describe, expect, it } from 'vitest';
import { MAX_LIVES } from '../config/index.js';
import { defaultEconomyData, type EconomyData } from '../model/index.js';
import { creditReward } from './creditRewardService.js';

function makeState(overrides: Partial<EconomyData> = {}): EconomyData {
  return {
    ...defaultEconomyData,
    coins: 100,
    lives: 3,
    lastLifeLostTimestamp: 123456,
    ...overrides,
  };
}

describe('creditReward', () => {
  it('credits coins and multiple bonuses in a single transition', () => {
    const res = creditReward(makeState(), {
      coins: 50,
      bonuses: { hint: 1, hourglass: 2 },
      source: 'test',
    });
    expect(res.applied).toBe(true);
    if (!res.applied) return;
    expect(res.coinsAdded).toBe(50);
    expect(res.state.coins).toBe(150);
    expect(res.state.bonusInventory.hint).toBe(1);
    expect(res.state.bonusInventory.hourglass).toBe(2);
    expect(res.bonusesAdded).toEqual({ hint: 1, hourglass: 2 });
  });

  it('caps lives at MAX_LIVES and clears lastLifeLostTimestamp when full', () => {
    const res = creditReward(makeState({ lives: MAX_LIVES - 1 }), {
      lives: 3,
      source: 'chest',
    });
    expect(res.applied).toBe(true);
    if (!res.applied) return;
    expect(res.state.lives).toBe(MAX_LIVES);
    expect(res.livesAdded).toBe(1);
    expect(res.state.lastLifeLostTimestamp).toBeNull();
  });

  it('rejects negative, decimal, NaN, and empty rewards', () => {
    const base = makeState();
    expect(creditReward(base, { coins: -10, source: 'bad' })).toEqual({
      applied: false,
      reason: 'invalid_amount',
      state: base,
    });
    expect(creditReward(base, { coins: 1.5, source: 'bad' })).toEqual({
      applied: false,
      reason: 'invalid_amount',
      state: base,
    });
    expect(creditReward(base, { lives: Number.NaN, source: 'bad' })).toEqual({
      applied: false,
      reason: 'invalid_amount',
      state: base,
    });
    expect(creditReward(base, { bonuses: { hint: -1 }, source: 'bad' })).toEqual({
      applied: false,
      reason: 'invalid_amount',
      state: base,
    });
    expect(creditReward(base, { bonuses: { undo: 2.2 }, source: 'bad' })).toEqual({
      applied: false,
      reason: 'invalid_amount',
      state: base,
    });
    expect(creditReward(base, { source: 'empty' })).toEqual({
      applied: false,
      reason: 'empty_reward',
      state: base,
    });
  });
});
