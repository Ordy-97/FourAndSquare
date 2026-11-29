import type { BonusId } from '@fourandsquare/game-core';
import type { EconomyData } from '../model/index.js';
import { grantBonus } from './rewardService.js';

export function creditGiftedBonuses(
  state: EconomyData,
  levelId: string,
  gifted?: Partial<Record<BonusId, number>>,
): { state: EconomyData; credited: boolean } {
  if (state.giftedLevelsCredited.includes(levelId) || !gifted) {
    return { state, credited: false };
  }
  const entries = Object.entries(gifted).filter(
    (entry): entry is [BonusId, number] => typeof entry[1] === 'number' && entry[1] > 0,
  );
  if (entries.length === 0) {
    return { state, credited: false };
  }

  let nextInventory = state.bonusInventory;
  for (const [bonusId, count] of entries) {
    nextInventory = grantBonus(nextInventory, bonusId, count);
  }

  const nextState: EconomyData = {
    ...state,
    bonusInventory: nextInventory,
    giftedLevelsCredited: [...state.giftedLevelsCredited, levelId],
  };

  return { state: nextState, credited: true };
}
