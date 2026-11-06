import { describe, expect, it } from 'vitest';
import {
  applyDefeatLifeLoss,
  calculateCoinsGain,
  calculateLevelStars,
  calculateRegeneratedLives,
  calculateTotalStars,
  calculateXpGain,
  formatCooldown,
} from './services/index.js';

describe('Economy Services Pure Logic', () => {
  it('calculates XP gain (10 x levelNumber on first win only)', () => {
    expect(calculateXpGain(1, true)).toBe(10);
    expect(calculateXpGain(5, true)).toBe(50);
    expect(calculateXpGain(12, true)).toBe(120);
    expect(calculateXpGain(1, false)).toBe(0);
    expect(calculateXpGain(5, false)).toBe(0);
  });

  it('calculates coins gain (100 on first win only)', () => {
    expect(calculateCoinsGain(true)).toBe(100);
    expect(calculateCoinsGain(false)).toBe(0);
  });

  it('tracks best stars per level and total cumulative stars', () => {
    expect(calculateLevelStars(undefined, 2)).toBe(2);
    expect(calculateLevelStars(2, 1)).toBe(2);
    expect(calculateLevelStars(2, 3)).toBe(3);

    const levels = {
      '1': { stars: 3 },
      '2': { stars: 2 },
      '3': { stars: 1 },
    };
    expect(calculateTotalStars(levels)).toBe(6);
  });

  it('loses life only on defeat in Adventure mode', () => {
    const t0 = 1000000;
    const lostInAdventure = applyDefeatLifeLoss(5, 'adventure', t0, null);
    expect(lostInAdventure.lives).toBe(4);
    expect(lostInAdventure.lastLostTimestamp).toBe(t0);

    const noLossInArena = applyDefeatLifeLoss(5, 'arena', t0, null);
    expect(noLossInArena.lives).toBe(5);
    expect(noLossInArena.lastLostTimestamp).toBeNull();
  });

  it('regenerates lives across multiple intervals and caps strictly at 5', () => {
    const t0 = 1000000;
    const intervalMs = 5 * 60 * 1000;

    // 1 interval (5 minutes)
    const res1 = calculateRegeneratedLives(4, t0, t0 + intervalMs);
    expect(res1.lives).toBe(5);
    expect(res1.lastLostTimestamp).toBeNull();
    expect(res1.remainingCooldownMs).toBeNull();

    // 2 intervals (12 minutes on starting 2 lives: 2 lives gained, 3 min remaining)
    const res2 = calculateRegeneratedLives(2, t0, t0 + 12 * 60 * 1000);
    expect(res2.lives).toBe(4);
    expect(res2.lastLostTimestamp).toBe(t0 + 2 * intervalMs);
    expect(res2.remainingCooldownMs).toBe(3 * 60 * 1000);

    // 5 intervals (30 minutes on starting 1 life) -> capped at 5
    const res3 = calculateRegeneratedLives(1, t0, t0 + 30 * 60 * 1000);
    expect(res3.lives).toBe(5);
    expect(res3.lastLostTimestamp).toBeNull();

    // 24 hours later -> still 5
    const res4 = calculateRegeneratedLives(0, t0, t0 + 24 * 60 * 60 * 1000);
    expect(res4.lives).toBe(5);
  });

  it('formats remaining cooldown timer', () => {
    expect(formatCooldown(5 * 60 * 1000)).toBe('05:00');
    expect(formatCooldown(125 * 1000)).toBe('02:05');
    expect(formatCooldown(null)).toBeNull();
    expect(formatCooldown(0)).toBeNull();
  });
});
