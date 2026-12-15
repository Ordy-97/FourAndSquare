import { STAKE_TIERS, type ArenaEndReason, type ArenaStakeTierId, type PlayerId } from './types.ts';

export function computeSettlement(
  tierId: ArenaStakeTierId,
  winner: PlayerId | 'draw',
  scores: Readonly<Record<PlayerId, number>>,
  reason: ArenaEndReason,
) {
  const tier = STAKE_TIERS[tierId];
  const forPlayer = (won: boolean, xpBase: number) => {
    const payout = winner === 'draw' ? tier.stake : won ? tier.pot : 0;
    const factor =
      winner === 'draw' ? tier.drawXpFactor : won ? tier.winXpFactor : tier.lossXpFactor;
    return {
      coinsPayout: payout,
      coinsNet: payout - tier.stake,
      xpGain: xpBase * factor,
    };
  };
  return {
    tierId,
    stakeAmount: tier.stake,
    potAmount: tier.pot,
    winner,
    reason,
    player1: forPlayer(winner === 'player1', scores.player1),
    player2: forPlayer(winner === 'player2', scores.player2),
  };
}
