import type { PlayerId } from '../grid/index.js';
import {
  ARENA_FRIENDLY_DAILY_XP_CAP_MATCHES,
  ARENA_STAKE_TIERS,
  type ArenaEndReason,
  type ArenaStakeTierId,
} from './config.js';

export interface ArenaAffordabilityResult {
  readonly allowed: boolean;
  readonly reason?: 'insufficient_coins' | 'insufficient_xp' | 'arena_locked';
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
  readonly friendlyMatchesToday?: Readonly<Record<PlayerId, number>>;
}

export function canAffordArenaTier(
  tierId: ArenaStakeTierId,
  coins: number,
  xp: number,
  isArenaUnlocked = true,
): ArenaAffordabilityResult {
  if (tierId !== 'friendly' && !isArenaUnlocked) {
    return { allowed: false, reason: 'arena_locked' };
  }
  const tier = ARENA_STAKE_TIERS[tierId];
  if (xp < tier.minXp) {
    return { allowed: false, reason: 'insufficient_xp' };
  }
  if (coins < tier.stake) {
    return { allowed: false, reason: 'insufficient_coins' };
  }
  return { allowed: true };
}

export function computeFriendlyDailyXpGain(
  rawXpGain: number,
  completedFriendlyMatchesToday: number,
): number {
  if (completedFriendlyMatchesToday >= ARENA_FRIENDLY_DAILY_XP_CAP_MATCHES) {
    return 0;
  }
  return Math.max(0, rawXpGain);
}

function resolveEffectiveXp(
  tierId: ArenaStakeTierId,
  rawXpGain: number,
  dailyCount?: number,
): number {
  if (tierId !== 'friendly' || dailyCount === undefined) {
    return Math.max(0, rawXpGain);
  }
  return computeFriendlyDailyXpGain(rawXpGain, dailyCount);
}

function buildPlayerOutcome(stake: number, payout: number, xpGain: number): PlayerSettlement {
  return Object.freeze({
    coinsPayout: payout,
    coinsNet: payout - stake,
    xpGain: Math.max(0, xpGain),
  });
}

export function computeArenaSettlement(input: SettlementInput): ArenaSettlement {
  const tier = ARENA_STAKE_TIERS[input.tierId];
  const { stake, pot } = tier;
  const s1 = Math.max(0, input.scores.player1);
  const s2 = Math.max(0, input.scores.player2);
  const daily = input.friendlyMatchesToday;

  if (input.winner === 'draw') {
    const p1Xp = resolveEffectiveXp(input.tierId, s1 * tier.drawXpFactor, daily?.player1);
    const p2Xp = resolveEffectiveXp(input.tierId, s2 * tier.drawXpFactor, daily?.player2);
    return Object.freeze({
      tierId: input.tierId,
      stakeAmount: stake,
      potAmount: pot,
      winner: 'draw',
      reason: input.reason,
      player1: buildPlayerOutcome(stake, stake, p1Xp),
      player2: buildPlayerOutcome(stake, stake, p2Xp),
    });
  }

  const p1Won = input.winner === 'player1';
  const p1Xp = resolveEffectiveXp(
    input.tierId,
    s1 * (p1Won ? tier.winXpFactor : tier.lossXpFactor),
    daily?.player1,
  );
  const p2Xp = resolveEffectiveXp(
    input.tierId,
    s2 * (p1Won ? tier.lossXpFactor : tier.winXpFactor),
    daily?.player2,
  );
  return Object.freeze({
    tierId: input.tierId,
    stakeAmount: stake,
    potAmount: pot,
    winner: input.winner,
    reason: input.reason,
    player1: buildPlayerOutcome(stake, p1Won ? pot : 0, p1Xp),
    player2: buildPlayerOutcome(stake, p1Won ? 0 : pot, p2Xp),
  });
}
