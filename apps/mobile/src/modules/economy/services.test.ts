import { describe, expect, it } from 'vitest';
import {
  applyDefeatLifeLoss,
  calculateCoinsGain,
  calculateLevelStars,
  calculateRegeneratedLives,
  calculateTotalStars,
  calculateXpGain,
  formatCooldown,
  formatFullRecharge,
  getLifeRegenIntervalMs,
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

  it('resolves variable regeneration interval from adsEnabled flag', () => {
    expect(getLifeRegenIntervalMs({ adsEnabled: false })).toBe(5 * 60 * 1000);
    expect(getLifeRegenIntervalMs({ adsEnabled: true })).toBe(15 * 60 * 1000);
  });

  it('regenerates lives at 5 min interval and caps strictly at 5', () => {
    const t0 = 1000000;
    const intervalMs = getLifeRegenIntervalMs({ adsEnabled: false });

    const res1 = calculateRegeneratedLives(4, t0, t0 + intervalMs, intervalMs);
    expect(res1.lives).toBe(5);
    expect(res1.lastLostTimestamp).toBeNull();
    expect(res1.remainingCooldownMs).toBeNull();
    expect(res1.remainingFullRechargeMs).toBeNull();

    const res2 = calculateRegeneratedLives(2, t0, t0 + 12 * 60 * 1000, intervalMs);
    expect(res2.lives).toBe(4);
    expect(res2.lastLostTimestamp).toBe(t0 + 2 * intervalMs);
    expect(res2.remainingCooldownMs).toBe(3 * 60 * 1000);
    expect(res2.remainingFullRechargeMs).toBe(3 * 60 * 1000);

    const res3 = calculateRegeneratedLives(1, t0, t0 + 30 * 60 * 1000, intervalMs);
    expect(res3.lives).toBe(5);
    expect(res3.lastLostTimestamp).toBeNull();

    const res4 = calculateRegeneratedLives(0, t0, t0 + 24 * 60 * 60 * 1000, intervalMs);
    expect(res4.lives).toBe(5);
  });

  it('regenerates lives at 15 min interval and keeps lastLostTimestamp on switch', () => {
    const t0 = 1000000;
    const interval15Ms = getLifeRegenIntervalMs({ adsEnabled: true });

    // 3 minutes elapsed while switching from 5 min to 15 min: timestamp untouched, 12 min left
    const midSwitch = calculateRegeneratedLives(4, t0, t0 + 3 * 60 * 1000, interval15Ms);
    expect(midSwitch.lives).toBe(4);
    expect(midSwitch.lastLostTimestamp).toBe(t0);
    expect(midSwitch.remainingCooldownMs).toBe(12 * 60 * 1000);
    expect(midSwitch.remainingFullRechargeMs).toBe(12 * 60 * 1000);

    // Full recharge from 0 lives at 15 min/life = 75 min
    const fromZero = calculateRegeneratedLives(0, t0, t0, interval15Ms);
    expect(fromZero.remainingCooldownMs).toBe(15 * 60 * 1000);
    expect(fromZero.remainingFullRechargeMs).toBe(75 * 60 * 1000);

    // 32 min elapsed from 2 lives: +2 lives, 2 min elapsed into last life -> 13 min left
    const multi = calculateRegeneratedLives(2, t0, t0 + 32 * 60 * 1000, interval15Ms);
    expect(multi.lives).toBe(4);
    expect(multi.lastLostTimestamp).toBe(t0 + 2 * interval15Ms);
    expect(multi.remainingCooldownMs).toBe(13 * 60 * 1000);
    expect(multi.remainingFullRechargeMs).toBe(13 * 60 * 1000);
  });

  it('formats remaining cooldown up to 15:00 and full recharge durations', () => {
    expect(formatCooldown(15 * 60 * 1000)).toBe('15:00');
    expect(formatCooldown(14 * 60 * 1000 + 59 * 1000)).toBe('14:59');
    expect(formatCooldown(5 * 60 * 1000)).toBe('05:00');
    expect(formatCooldown(125 * 1000)).toBe('02:05');
    expect(formatCooldown(null)).toBeNull();
    expect(formatCooldown(0)).toBeNull();

    expect(formatFullRecharge(75 * 60 * 1000)).toBe('1h 15m');
    expect(formatFullRecharge(60 * 60 * 1000)).toBe('1h 00m');
    expect(formatFullRecharge(7 * 60 * 1000 + 30 * 1000)).toBe('07:30');
    expect(formatFullRecharge(null)).toBeNull();
    expect(formatFullRecharge(0)).toBeNull();
  });
});
