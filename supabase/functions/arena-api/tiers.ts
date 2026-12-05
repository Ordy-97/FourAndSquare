import type { ArenaStakeTierId } from './types.ts';

export interface StakeTierSpec {
  readonly id: ArenaStakeTierId;
  readonly stake: number;
  readonly pot: number;
  readonly winXpFactor: number;
  readonly lossXpFactor: number;
  readonly drawXpFactor: number;
  readonly minXp: number;
}

export const STAKE_TIERS: Readonly<Record<ArenaStakeTierId, StakeTierSpec>> = {
  friendly: {
    id: 'friendly',
    stake: 0,
    pot: 0,
    winXpFactor: 10,
    lossXpFactor: 5,
    drawXpFactor: 5,
    minXp: 0,
  },
  discovery: {
    id: 'discovery',
    stake: 25,
    pot: 50,
    winXpFactor: 50,
    lossXpFactor: 10,
    drawXpFactor: 25,
    minXp: 0,
  },
  classic: {
    id: 'classic',
    stake: 200,
    pot: 400,
    winXpFactor: 50,
    lossXpFactor: 10,
    drawXpFactor: 25,
    minXp: 0,
  },
  elite: {
    id: 'elite',
    stake: 1000,
    pot: 2000,
    winXpFactor: 75,
    lossXpFactor: 15,
    drawXpFactor: 25,
    minXp: 1000,
  },
};
