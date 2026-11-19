export { calculateXpGain } from './xpService.js';
export { calculateCoinsGain } from './coinsService.js';
export { calculateLevelStars, calculateTotalStars } from './starsService.js';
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
} from './rewardService.js';

export { creditGiftedBonuses } from './giftedBonusService.js';

export {
  pityBonusOffer,
  PITY_FAILURES_THRESHOLD,
  type PityLevelContext,
} from './pityBonusService.js';
