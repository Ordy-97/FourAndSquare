import type { PlayerId } from '../grid/index.js';
import { ARENA_STAKE_TIERS, type ArenaEndReason, type ArenaStakeTierId } from './config.js';

export interface ArenaAffordabilityResult {
  readonly allowed: boolean;
  readonly reason?: 'insufficient_coins' | 'insufficient_xp';
}

export interface PlayerSettlement {
  readonly coinsPayout: number;
  readonly coinsNet: number;
  readonly xpGain: number;
}

export interface ArenaSettlement {
  readonly tierId: ArenaStakeTierId;
  readonly stakeAmount: number;
  readonly potAmount: number;
  readonly winner: PlayerId | 'draw';
  readonly reason: ArenaEndReason;
  readonly player1: PlayerSettlement;
  readonly player2: PlayerSettlement;
}

export interface SettlementInput {
  readonly tierId: ArenaStakeTierId;
  readonly winner: PlayerId | 'draw';
  readonly scores: Readonly<Record<PlayerId, number>>;
  readonly reason: ArenaEndReason;
}

export function canAffordArenaTier(
  tierId: ArenaStakeTierId,
  coins: number,
  xp: number,
): ArenaAffordabilityResult {
  const tier = ARENA_STAKE_TIERS[tierId];
  if (xp < tier.minXp) {
    return { allowed: false, reason: 'insufficient_xp' };
  }
  if (coins < tier.stake) {
    return { allowed: false, reason: 'insufficient_coins' };
  }
  return { allowed: true };
}

function buildPlayerOutcome(
  stake: number,
  payout: number,
  score: number,
  xpFactor: number,
): PlayerSettlement {
  return Object.freeze({
    coinsPayout: payout,
    coinsNet: payout - stake,
    xpGain: Math.max(0, score) * xpFactor,
  });
}

export function computeArenaSettlement(input: SettlementInput): ArenaSettlement {
  const tier = ARENA_STAKE_TIERS[input.tierId];
  const { stake, pot } = tier;
  const s1 = input.scores.player1;
  const s2 = input.scores.player2;

  if (input.winner === 'draw') {
    return Object.freeze({
      tierId: input.tierId,
      stakeAmount: stake,
      potAmount: pot,
      winner: 'draw',
      reason: input.reason,
      player1: buildPlayerOutcome(stake, stake, s1, tier.drawXpFactor),
      player2: buildPlayerOutcome(stake, stake, s2, tier.drawXpFactor),
    });
  }

  const p1Won = input.winner === 'player1';
  return Object.freeze({
    tierId: input.tierId,
    stakeAmount: stake,
    potAmount: pot,
    winner: input.winner,
    reason: input.reason,
    player1: buildPlayerOutcome(
      stake,
      p1Won ? pot : 0,
      s1,
      p1Won ? tier.winXpFactor : tier.lossXpFactor,
    ),
    player2: buildPlayerOutcome(
      stake,
      p1Won ? 0 : pot,
      s2,
      p1Won ? tier.lossXpFactor : tier.winXpFactor,
    ),
  });
}
