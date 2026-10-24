import { describe, expect, it } from 'vitest';
import { interpolateCounter } from './counterInterpolation.js';

describe('interpolateCounter pure service', () => {
  it('returns initial value at progress 0', () => {
    expect(interpolateCounter(0, 100, 0)).toBe(0);
    expect(interpolateCounter(50, 150, -0.2)).toBe(50);
  });

  it('returns target value at progress 1', () => {
    expect(interpolateCounter(0, 100, 1)).toBe(100);
    expect(interpolateCounter(20, 80, 1.2)).toBe(80);
  });

  it('interpolates smoothly with deceleration easing (ease-out cubic)', () => {
    // At progress 0.5, ease-out cubic is: 1 - (1 - 0.5)^3 = 1 - 0.125 = 0.875
    // so 0 -> 100 is around 88
    const val = interpolateCounter(0, 100, 0.5);
    expect(val).toBeGreaterThan(50);
    expect(val).toBe(88);
  });

  it('works with decreasing values or identical numbers', () => {
    expect(interpolateCounter(100, 100, 0.5)).toBe(100);
    expect(interpolateCounter(10, 0, 1)).toBe(0);
  });
});
