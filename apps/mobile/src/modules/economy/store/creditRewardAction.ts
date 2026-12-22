import {
  creditReward,
  type CreditRewardInput,
  type CreditRewardResult,
} from '../services/creditRewardService.js';
import type { BonusStoreContext } from './bonusActions.js';
import { getEconomyStorage, toEconomyData } from './economyActions.js';

export async function executeCreditReward(
  ctx: BonusStoreContext,
  reward: CreditRewardInput,
): Promise<CreditRewardResult> {
  const current = toEconomyData(ctx.get());
  const result = creditReward(current, reward);
  if (!result.applied) return result;
  ctx.set({
    coins: result.state.coins,
    bonusInventory: result.state.bonusInventory,
    lives: result.state.lives,
    lastLifeLostTimestamp: result.state.lastLifeLostTimestamp,
  });
  await getEconomyStorage().save(result.state);
  return result;
}
