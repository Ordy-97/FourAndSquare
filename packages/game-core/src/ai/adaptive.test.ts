import { describe, expect, it } from 'vitest';
import { AI_PROFILES } from './profiles.js';
import { AI_PROFILE_KEYS, type AiProfileKey } from './types.js';
import { computeAdaptiveTuning } from './adaptive.js';

describe('computeAdaptiveTuning - streak scaling', () => {
  const profile = AI_PROFILES.easy;

  it('streak 0 and 1 have zero effect and null hint', () => {
    expect(computeAdaptiveTuning(profile, 0)).toEqual({
      attackDelta: 0,
      defenseDelta: 0,
      hintAfterMs: null,
    });
    expect(computeAdaptiveTuning(profile, 1)).toEqual({
      attackDelta: 0,
      defenseDelta: 0,
      hintAfterMs: null,
    });
  });

  it('streak 2: defense -5 points, attack -3 points, null hint', () => {
    expect(computeAdaptiveTuning(profile, 2)).toEqual({
      attackDelta: -0.03,
      defenseDelta: -0.05,
      hintAfterMs: null,
    });
  });

  it('streak 3: defense -10 points, attack -5 points, null hint', () => {
    expect(computeAdaptiveTuning(profile, 3)).toEqual({
      attackDelta: -0.05,
      defenseDelta: -0.1,
      hintAfterMs: null,
    });
  });

  it('streak 4: defense -15 points, attack -8 points, 6s hint', () => {
    expect(computeAdaptiveTuning(profile, 4)).toEqual({
      attackDelta: -0.08,
      defenseDelta: -0.15,
      hintAfterMs: 6000,
    });
  });

  it('streak 5+: defense -20 points, attack -10 points, 6s hint', () => {
    expect(computeAdaptiveTuning(profile, 5)).toEqual({
      attackDelta: -0.1,
      defenseDelta: -0.2,
      hintAfterMs: 6000,
    });
    expect(computeAdaptiveTuning(profile, 8)).toEqual({
      attackDelta: -0.1,
      defenseDelta: -0.2,
      hintAfterMs: 6000,
    });
  });
});

describe('computeAdaptiveTuning - tier floors', () => {
  it('beginner rates never drop below 0 at streak 5+', () => {
    const tuning = computeAdaptiveTuning(AI_PROFILES.beginner, 10);
    const effAttack = AI_PROFILES.beginner.attackRate + tuning.attackDelta;
    const effDefense = AI_PROFILES.beginner.defenseRate + tuning.defenseDelta;
    expect(effAttack).toBeGreaterThanOrEqual(0);
    expect(effDefense).toBeGreaterThanOrEqual(0);
  });

  it('all tiers never drop below lower tier rates at streak 5+', () => {
    for (let i = 1; i < AI_PROFILE_KEYS.length; i++) {
      const key = AI_PROFILE_KEYS[i] as AiProfileKey;
      const lowerKey = AI_PROFILE_KEYS[i - 1] as AiProfileKey;
      const profile = AI_PROFILES[key];
      const lowerProfile = AI_PROFILES[lowerKey];

      const tuning = computeAdaptiveTuning(profile, 10);
      const effAttack = profile.attackRate + tuning.attackDelta;
      const effDefense = profile.defenseRate + tuning.defenseDelta;

      expect(effAttack).toBeGreaterThanOrEqual(lowerProfile.attackRate - 0.0001);
      expect(effDefense).toBeGreaterThanOrEqual(lowerProfile.defenseRate - 0.0001);
    }
  });

  it('reset on victory: streak drops to 0 resulting in neutral tuning', () => {
    const profile = AI_PROFILES.easy;
    let failStreak = 4;
    expect(computeAdaptiveTuning(profile, failStreak).hintAfterMs).toBe(6000);
    // victory resets failStreak to 0
    failStreak = 0;
    const afterVictory = computeAdaptiveTuning(profile, failStreak);
    expect(afterVictory).toEqual({
      attackDelta: 0,
      defenseDelta: 0,
      hintAfterMs: null,
    });
  });

  it('adaptiveStart = 1 triggers scaling at first failure', () => {
    const profile = AI_PROFILES.easy;
    expect(computeAdaptiveTuning(profile, 0, 1)).toEqual({
      attackDelta: 0,
      defenseDelta: 0,
      hintAfterMs: null,
    });
    expect(computeAdaptiveTuning(profile, 1, 1)).toEqual({
      attackDelta: -0.03,
      defenseDelta: -0.05,
      hintAfterMs: null,
    });
    expect(computeAdaptiveTuning(profile, 2, 1)).toEqual({
      attackDelta: -0.05,
      defenseDelta: -0.1,
      hintAfterMs: null,
    });
    expect(computeAdaptiveTuning(profile, 3, 1)).toEqual({
      attackDelta: -0.08,
      defenseDelta: -0.15,
      hintAfterMs: 6000,
    });
    expect(computeAdaptiveTuning(profile, 4, 1)).toEqual({
      attackDelta: -0.1,
      defenseDelta: -0.2,
      hintAfterMs: 6000,
    });
  });
});
