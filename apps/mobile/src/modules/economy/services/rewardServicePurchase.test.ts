import { describe, it, expect } from 'vitest';
import { defaultBonusInventory } from '../model/index.js';
import { purchase } from './rewardService.js';

describe('rewardService purchase lives', () => {
  it('purchases 1 life when lives < 5', () => {
    const res = purchase({ coins: 100, lives: 3 }, defaultBonusInventory, {
      cost: 80,
      livesGain: 1,
    });
    expect(res.success).toBe(true);
    expect(res.coins).toBe(20);
    expect(res.lives).toBe(4);
  });

  it('refuses to purchase life when lives are already at 5', () => {
    const res = purchase({ coins: 100, lives: 5 }, defaultBonusInventory, {
      cost: 80,
      livesGain: 1,
    });
    expect(res.success).toBe(false);
    expect(res.coins).toBe(100);
    expect(res.lives).toBe(5);
  });

  it('refills lives completely up to 5', () => {
    const res = purchase({ coins: 300, lives: 1 }, defaultBonusInventory, {
      cost: 200,
      refillLives: true,
    });
    expect(res.success).toBe(true);
    expect(res.coins).toBe(100);
    expect(res.lives).toBe(5);
  });

  it('refuses refill when lives are already at 5', () => {
    const res = purchase({ coins: 300, lives: 5 }, defaultBonusInventory, {
      cost: 200,
      refillLives: true,
    });
    expect(res.success).toBe(false);
    expect(res.coins).toBe(300);
  });

  it('refuses purchase when balance is insufficient for lives', () => {
    const res = purchase({ coins: 50, lives: 2 }, defaultBonusInventory, {
      cost: 80,
      livesGain: 1,
    });
    expect(res.success).toBe(false);
    expect(res.coins).toBe(50);
    expect(res.lives).toBe(2);
  });
});
