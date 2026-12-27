export {
  MAX_LIVES,
  LIFE_REGEN_MINUTES_DEFAULT,
  LIFE_REGEN_MINUTES_WITH_ADS,
  COINS_PER_FIRST_WIN,
  XP_PER_LEVEL_FACTOR,
  ONLINE_UNLOCK_LEVEL,
  ONLINE_UNLOCK_XP,
  SHOP_UNLOCK_LEVEL,
  SHOP_UNLOCK_PREVIOUS_LEVEL,
  INITIAL_LIVES,
  ECONOMY_STORAGE_KEY,
  ECONOMY_SCHEMA_VERSION,
} from './constants.js';

export { REWARDS_CONFIG, type RewardsConfig } from './rewardsConfig.js';

export {
  CHAPTER_UNLOCK_CONFIG,
  getChapterUnlockThreshold,
  type ChapterUnlockThreshold,
} from './chapterUnlockConfig.js';
