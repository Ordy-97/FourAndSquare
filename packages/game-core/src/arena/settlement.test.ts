import { describe, expect, it } from 'vitest';
import { canAffordArenaTier, computeArenaSettlement } from './index.js';

describe('arena settlement and affordability', () => {
  it('validates coin balance and elite XP threshold (1000 XP)', () => {
    expect(canAffordArenaTier('friendly', 0, 0)).toEqual({ allowed: true });
    expect(canAffordArenaTier('discovery', 24, 500)).toEqual({
      allowed: false,
      reason: 'insufficient_coins',
    });
    expect(canAffordArenaTier('discovery', 25, 500)).toEqual({ allowed: true });
    expect(canAffordArenaTier('classic', 199, 800)).toEqual({
      allowed: false,
      reason: 'insufficient_coins',
    });
    expect(canAffordArenaTier('classic', 200, 800)).toEqual({ allowed: true });
    expect(canAffordArenaTier('elite', 5000, 999)).toEqual({
      allowed: false,
      reason: 'insufficient_xp',
    });
    expect(canAffordArenaTier('elite', 999, 1000)).toEqual({
      allowed: false,
      reason: 'insufficient_coins',
    });
    expect(canAffordArenaTier('elite', 1000, 1000)).toEqual({ allowed: true });
  });

  it('computes classic tier victory settlement (200 stake, 400 pot, 50x / 10x XP)', () => {
    const res = computeArenaSettlement({
      tierId: 'classic',
      winner: 'player1',
      scores: { player1: 4, player2: 2 },
      reason: 'gridFull',
    });
    expect(res.potAmount).toBe(400);
    expect(res.player1).toEqual({ coinsPayout: 400, coinsNet: 200, xpGain: 200 });
    expect(res.player2).toEqual({ coinsPayout: 0, coinsNet: -200, xpGain: 20 });
  });

  it('computes elite tier victory settlement (1000 stake, 2000 pot, 75x / 15x XP)', () => {
    const res = computeArenaSettlement({
      tierId: 'elite',
      winner: 'player2',
      scores: { player1: 3, player2: 5 },
      reason: 'targetScoreReached',
    });
    expect(res.potAmount).toBe(2000);
    expect(res.player1).toEqual({ coinsPayout: 0, coinsNet: -1000, xpGain: 45 });
    expect(res.player2).toEqual({ coinsPayout: 2000, coinsNet: 1000, xpGain: 375 });
  });

  it('refunds stakes and awards 25x score XP on draw for staked tiers', () => {
    const res = computeArenaSettlement({
      tierId: 'discovery',
      winner: 'draw',
      scores: { player1: 3, player2: 3 },
      reason: 'noPotentialSquares',
    });
    expect(res.player1).toEqual({ coinsPayout: 25, coinsNet: 0, xpGain: 75 });
    expect(res.player2).toEqual({ coinsPayout: 25, coinsNet: 0, xpGain: 75 });
  });

  it('computes friendly tier with zero coins movement', () => {
    const res = computeArenaSettlement({
      tierId: 'friendly',
      winner: 'player1',
      scores: { player1: 2, player2: 1 },
      reason: 'abandon',
    });
    expect(res.potAmount).toBe(0);
    expect(res.player1).toEqual({ coinsPayout: 0, coinsNet: 0, xpGain: 20 });
    expect(res.player2).toEqual({ coinsPayout: 0, coinsNet: 0, xpGain: 5 });
  });
});
