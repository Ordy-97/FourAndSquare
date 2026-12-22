import type { BonusId } from '@fourandsquare/game-core';
import { MAX_LIVES } from '../config/index.js';
import type { BonusInventory, EconomyData } from '../model/index.js';
import { grantBonus } from './rewardService.js';

export interface CreditRewardInput {
  readonly coins?: number;
  readonly bonuses?: Partial<Record<BonusId, number>>;
  readonly lives?: number;
  readonly source: string;
}

export type CreditRewardResult =
  | {
      readonly applied: true;
      readonly state: EconomyData;
      readonly coinsAdded: number;
      readonly livesAdded: number;
      readonly bonusesAdded: Partial<Record<BonusId, number>>;
    }
  | {
      readonly applied: false;
      readonly reason: 'invalid_amount' | 'empty_reward';
      readonly state: EconomyData;
    };

function isValidNonNegativeInt(value: number | undefined): boolean {
  if (value === undefined) return true;
  return Number.isFinite(value) && Number.isInteger(value) && value >= 0;
}

function validateBonuses(bonuses: Partial<Record<BonusId, number>> | undefined): {
  valid: boolean;
  hasPositive: boolean;
  entries: readonly [BonusId, number][];
} {
  if (!bonuses) return { valid: true, hasPositive: false, entries: [] };
  const entries: [BonusId, number][] = [];
  let hasPositive = false;
  for (const [id, count] of Object.entries(bonuses) as [BonusId, number | undefined][]) {
    if (!isValidNonNegativeInt(count)) {
      return { valid: false, hasPositive: false, entries: [] };
    }
    if (count !== undefined && count > 0) {
      hasPositive = true;
      entries.push([id, count]);
    }
  }
  return { valid: true, hasPositive, entries };
}

function applyBonuses(
  inventory: BonusInventory,
  entries: readonly [BonusId, number][],
): { nextInventory: BonusInventory; bonusesAdded: Partial<Record<BonusId, number>> } {
  let nextInventory = inventory;
  const bonusesAdded: Partial<Record<BonusId, number>> = {};
  for (const [id, count] of entries) {
    nextInventory = grantBonus(nextInventory, id, count);
    bonusesAdded[id] = count;
  }
  return { nextInventory, bonusesAdded };
}

export function creditReward(state: EconomyData, reward: CreditRewardInput): CreditRewardResult {
  if (!isValidNonNegativeInt(reward.coins) || !isValidNonNegativeInt(reward.lives)) {
    return { applied: false, reason: 'invalid_amount', state };
  }
  const bonusCheck = validateBonuses(reward.bonuses);
  if (!bonusCheck.valid) {
    return { applied: false, reason: 'invalid_amount', state };
  }
  const coinsToAdd = reward.coins ?? 0;
  const livesToAdd = reward.lives ?? 0;
  if (coinsToAdd === 0 && livesToAdd === 0 && !bonusCheck.hasPositive) {
    return { applied: false, reason: 'empty_reward', state };
  }
  const { nextInventory, bonusesAdded } = applyBonuses(state.bonusInventory, bonusCheck.entries);
  const nextLives = Math.min(MAX_LIVES, state.lives + livesToAdd);
  const livesAdded = Math.max(0, nextLives - state.lives);
  const nextState: EconomyData = {
    ...state,
    coins: state.coins + coinsToAdd,
    bonusInventory: nextInventory,
    lives: nextLives,
    lastLifeLostTimestamp: nextLives >= MAX_LIVES ? null : state.lastLifeLostTimestamp,
  };
  return { applied: true, state: nextState, coinsAdded: coinsToAdd, livesAdded, bonusesAdded };
}
