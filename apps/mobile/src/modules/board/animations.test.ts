import { describe, expect, it } from 'vitest';
import { computeProgress, easeOutCubic, easeOutQuad } from './animations/index.js';

describe('Board Animations Progress & Easing', () => {
  it('computes linear progress clamped to [0, 1]', () => {
    expect(computeProgress(100, 100, 200)).toBe(0);
    expect(computeProgress(100, 50, 200)).toBe(0);
    expect(computeProgress(100, 200, 200)).toBe(0.5);
    expect(computeProgress(100, 300, 200)).toBe(1);
    expect(computeProgress(100, 500, 200)).toBe(1);
  });

  it('handles zero or negative duration safely', () => {
    expect(computeProgress(100, 150, 0)).toBe(1);
    expect(computeProgress(100, 150, -50)).toBe(1);
  });

  it('computes easeOutCubic curve accurately', () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(easeOutCubic(0.5)).toBeCloseTo(0.875, 3);
    // Monotonically increasing
    expect(easeOutCubic(0.3)).toBeLessThan(easeOutCubic(0.7));
  });

  it('computes easeOutQuad curve accurately', () => {
    expect(easeOutQuad(0)).toBe(0);
    expect(easeOutQuad(1)).toBe(1);
    expect(easeOutQuad(0.5)).toBeCloseTo(0.75, 3);
    // Monotonically increasing
    expect(easeOutQuad(0.2)).toBeLessThan(easeOutQuad(0.8));
  });
});
