import { describe, expect, it } from 'vitest';
import type { RandomPort } from '@fourandsquare/game-core';
import { ENTRANCE_MAX_DURATION_MS } from '../config/index.js';
import {
  BOARD_ENTRANCE_ANIMATIONS,
  pickEntrance,
  selectRandomEntrance,
  type BoardEntranceAnimation,
} from './boardEntrance.js';

describe('boardEntrance', () => {
  it('contains 6 distinct animation types and max duration of 450ms', () => {
    expect(BOARD_ENTRANCE_ANIMATIONS).toHaveLength(6);
    expect(new Set(BOARD_ENTRANCE_ANIMATIONS).size).toBe(6);
    expect(ENTRANCE_MAX_DURATION_MS).toBe(450);
  });

  it('selects expected animation based on random input', () => {
    expect(selectRandomEntrance(0)).toBe('zoom');
    expect(selectRandomEntrance(0.18)).toBe('bounce');
    expect(selectRandomEntrance(0.35)).toBe('swirl');
    expect(selectRandomEntrance(0.55)).toBe('pop');
    expect(selectRandomEntrance(0.7)).toBe('slideUp');
    expect(selectRandomEntrance(0.99)).toBe('flip');
  });

  it('handles boundary value 1.0 safely without out-of-bounds error', () => {
    expect(selectRandomEntrance(1.0)).toBe('flip');
  });

  it('pickEntrance never returns the same animation twice consecutively', () => {
    const mockRandom: RandomPort = {
      next: () => 0.5,
    };

    let prev: BoardEntranceAnimation | null = null;
    for (let i = 0; i < 50; i += 1) {
      const next = pickEntrance('level-1', prev, mockRandom);
      if (prev !== null) {
        expect(next).not.toBe(prev);
      }
      prev = next;
    }
  });

  it('pickEntrance excludes previous choice even with random values', () => {
    for (const anim of BOARD_ENTRANCE_ANIMATIONS) {
      for (let r = 0; r <= 1.0; r += 0.1) {
        const result = pickEntrance('level-1', anim, { next: () => Math.min(0.999, r) });
        expect(result).not.toBe(anim);
      }
    }
  });
});
