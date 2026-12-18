export { calculateXpGain } from './xpService.js';
export { calculateCoinsGain } from './coinsService.js';
export {
  calculateLevelStars,
  calculateTotalStars,
  resolveNextLevelRecord,
  type VictoryOutcomeInput,
} from './starsService.js';
export { calculateRegeneratedLives, applyDefeatLifeLoss, formatCooldown } from './livesService.js';
export type { RegenerationResult, DefeatLifeLossResult } from './livesService.js';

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

export { computeIsShopUnlocked } from './shopUnlockService.js';
