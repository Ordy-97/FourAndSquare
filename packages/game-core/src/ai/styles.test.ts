import { describe, expect, it } from 'vitest';
import type { AiProfile } from './types.js';
import { applyAiStyle } from './styles.js';

const mockProfile: AiProfile = {
  id: 'easy',
  name: 'Easy',
  attackRate: 0.5,
  defenseRate: 0.5,
  constructionStrategy: 'random',
  constructionRandomWeight: 1,
  allowForks: false,
  forksSmallSquaresOnly: false,
  allowCombos: false,
  isAntiFrustrationActive: false,
  hasPerceptionBias: false,
};

describe('applyAiStyle', () => {
  it('leaves rates unchanged for balanced style', () => {
    const res = applyAiStyle(mockProfile, 'balanced');
    expect(res.attackRate).toBe(0.5);
    expect(res.defenseRate).toBe(0.5);
  });

  it('adjusts rates by +10% attack and -10% defense for racer style', () => {
    const res = applyAiStyle(mockProfile, 'racer');
    expect(res.attackRate).toBe(0.6);
    expect(res.defenseRate).toBe(0.4);
  });

  it('adjusts rates by -10% attack and +15% defense for blocker style', () => {
    const res = applyAiStyle(mockProfile, 'blocker');
    expect(res.attackRate).toBe(0.4);
    expect(res.defenseRate).toBe(0.65);
  });

  it('clamps rates at upper bound 1.0 (100%)', () => {
    const highProfile: AiProfile = { ...mockProfile, attackRate: 0.95, defenseRate: 0.9 };
    const resRacer = applyAiStyle(highProfile, 'racer');
    expect(resRacer.attackRate).toBe(1.0);
    const resBlocker = applyAiStyle(highProfile, 'blocker');
    expect(resBlocker.defenseRate).toBe(1.0);
  });

  it('clamps rates at lower bound 0.0 (0%)', () => {
    const lowProfile: AiProfile = { ...mockProfile, attackRate: 0.05, defenseRate: 0.05 };
    const resRacer = applyAiStyle(lowProfile, 'racer');
    expect(resRacer.defenseRate).toBe(0.0);
    const resBlocker = applyAiStyle(lowProfile, 'blocker');
    expect(resBlocker.attackRate).toBe(0.0);
  });

  it('resolves AI profiles from object, numeric levels and string keys', async () => {
    const { resolveAiProfile } = await import('./profiles.js');
    expect(resolveAiProfile(mockProfile)).toBe(mockProfile);
    expect(resolveAiProfile('easy').id).toBe('easy');
    expect(resolveAiProfile(4).id).toBe('easy');
    expect(resolveAiProfile(0).id).toBe('beginner');
    expect(resolveAiProfile(99).id).toBe('hard');
    expect(resolveAiProfile(-5).id).toBe('beginner');
    expect(resolveAiProfile('nonexistent' as unknown as 'easy').id).toBe('beginner');
  });
});
