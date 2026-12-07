import { describe, expect, it } from 'vitest';
import {
  ARENA_FRIENDLY_DAILY_XP_CAP_MATCHES,
  canAffordArenaTier,
  computeArenaSettlement,
  computeFriendlyDailyXpGain,
} from './index.js';

describe('arena settlement and affordability', () => {
  it('validates coin balance and elite XP threshold (1000 XP)', () => {
    expect(canAffordArenaTier('friendly', 0, 0, false)).toEqual({ allowed: true });
    expect(canAffordArenaTier('discovery', 500, 500, false)).toEqual({
      allowed: false,
      reason: 'arena_locked',
    });
    expect(canAffordArenaTier('classic', 500, 500, false)).toEqual({
      allowed: false,
      reason: 'arena_locked',
    });
    expect(canAffordArenaTier('elite', 5000, 5000, false)).toEqual({
      allowed: false,
      reason: 'arena_locked',
    });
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

  it('caps friendly XP at 5 matches per day per player without affecting staked tiers', () => {
    expect(ARENA_FRIENDLY_DAILY_XP_CAP_MATCHES).toBe(5);
    expect(computeFriendlyDailyXpGain(30, 0)).toBe(30);
    expect(computeFriendlyDailyXpGain(30, 4)).toBe(30);
    expect(computeFriendlyDailyXpGain(30, 5)).toBe(0);

    const cappedFriendly = computeArenaSettlement({
      tierId: 'friendly',
      winner: 'player1',
      scores: { player1: 3, player2: 2 },
      reason: 'gridFull',
      friendlyMatchesToday: { player1: 5, player2: 2 },
    });
    expect(cappedFriendly.player1.xpGain).toBe(0);
    expect(cappedFriendly.player2.xpGain).toBe(10);

    const drawCapped = computeArenaSettlement({
      tierId: 'friendly',
      winner: 'draw',
      scores: { player1: 2, player2: 2 },
      reason: 'gridFull',
      friendlyMatchesToday: { player1: 4, player2: 5 },
    });
    expect(drawCapped.player1.xpGain).toBe(10);
    expect(drawCapped.player2.xpGain).toBe(0);

    const stakedUnaffected = computeArenaSettlement({
      tierId: 'classic',
      winner: 'player1',
      scores: { player1: 3, player2: 1 },
      reason: 'gridFull',
      friendlyMatchesToday: { player1: 10, player2: 10 },
    });
    expect(stakedUnaffected.player1.xpGain).toBe(150);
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
