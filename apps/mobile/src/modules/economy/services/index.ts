export { calculateXpGain } from './xpService.js';
export { calculateCoinsGain } from './coinsService.js';
export {
  calculateLevelStars,
  calculateTotalStars,
  resolveNextLevelRecord,
  type VictoryOutcomeInput,
} from './starsService.js';
export {
  getLifeRegenIntervalMs,
  calculateRegeneratedLives,
  applyDefeatLifeLoss,
  formatCooldown,
  formatFullRecharge,
} from './livesService.js';
export type {
  LifeRegenIntervalOptions,
  RegenerationResult,
  DefeatLifeLossResult,
} from './livesService.js';

export {
  grantAdLife,
  refundDefeatLife,
  doubleVictoryCoins,
  doubleChestCoins,
} from './adRewardsService.js';
export type {
  VictoryRewardContext,
  GrantAdLifeResult,
  RefundDefeatLifeResult,
  DoubleVictoryCoinsResult,
  DoubleChestCoinsResult,
} from './adRewardsService.js';

export {
  computeLevelReward,
  claimAttemptReward,
  grantBonus,
  consumeBonus,
  purchase,
  claimChapterChest,
  type LevelRewardContext,
  type ClaimAttemptInput,
  type PurchaseItemInput,
} from './rewardService.js';

export { creditGiftedBonuses } from './giftedBonusService.js';

export {
  pityBonusOffer,
  PITY_FAILURES_THRESHOLD,
  type PityLevelContext,
} from './pityBonusService.js';

export {
  creditReward,
  type CreditRewardInput,
  type CreditRewardResult,
} from './creditRewardService.js';

export { computeIsShopUnlocked } from './shopUnlockService.js';
