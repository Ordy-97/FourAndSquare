import { describe, expect, it } from 'vitest';
import { BASE_REWARDS_TABLE, computeLevelReward } from './rewards.js';

describe('game-core economy: computeLevelReward', () => {
  it('returns 0 if stars <= 0', () => {
    expect(computeLevelReward({}, 0, true)).toBe(0);
    expect(computeLevelReward({}, -1, true)).toBe(0);
  });

  it('computes first clear rewards for standard levels', () => {
    expect(computeLevelReward({}, 1, true)).toBe(20);
    expect(computeLevelReward({}, 2, true)).toBe(30);
    expect(computeLevelReward({}, 3, true)).toBe(45);
    expect(computeLevelReward({ pacing: 'rise' }, 3, true)).toBe(45);
  });

  it('applies peak (1.5x) and boss (2.0x) multipliers', () => {
    expect(computeLevelReward({ pacing: 'peak' }, 1, true)).toBe(30);
    expect(computeLevelReward({ pacing: 'peak' }, 2, true)).toBe(45);
    expect(computeLevelReward({ pacing: 'peak' }, 3, true)).toBe(68);

    expect(computeLevelReward({ pacing: 'boss' }, 1, true)).toBe(40);
    expect(computeLevelReward({ pacing: 'boss' }, 2, true)).toBe(60);
    expect(computeLevelReward({ pacing: 'boss' }, 3, true)).toBe(90);
  });

  it('applies replay ratio (0.25x)', () => {
    expect(computeLevelReward({}, 1, false)).toBe(5);
    expect(computeLevelReward({}, 2, false)).toBe(7);
    expect(computeLevelReward({}, 3, false)).toBe(11);
    expect(computeLevelReward({ pacing: 'boss' }, 3, false)).toBe(22);
  });

  it('exports valid BASE_REWARDS_TABLE', () => {
    expect(BASE_REWARDS_TABLE.replayRatio).toBe(0.25);
    expect(BASE_REWARDS_TABLE.victoryCoins['3']).toBe(45);
  });
});
