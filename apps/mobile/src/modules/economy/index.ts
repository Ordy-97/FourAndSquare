export {
  MAX_LIVES,
  LIFE_REGEN_MINUTES,
  LIFE_REGEN_INTERVAL_MS,
  COINS_PER_FIRST_WIN,
  XP_PER_LEVEL_FACTOR,
  ONLINE_UNLOCK_LEVEL,
  ONLINE_UNLOCK_XP,
  SHOP_UNLOCK_LEVEL,
  SHOP_UNLOCK_PREVIOUS_LEVEL,
  INITIAL_LIVES,
  ECONOMY_STORAGE_KEY,
  ECONOMY_SCHEMA_VERSION,
  REWARDS_CONFIG,
  CHAPTER_UNLOCK_CONFIG,
  getChapterUnlockThreshold,
} from './config/index.js';
export type { RewardsConfig, ChapterUnlockThreshold } from './config/index.js';

export {
  levelRecordSchema,
  bonusInventorySchema,
  defaultBonusInventory,
  economyDataSchema,
  defaultEconomyData,
  economyMigrations,
} from './model/index.js';
export type {
  EconomyState,
  EconomyData,
  LevelRecord,
  BonusInventory,
  LivesDisplayInfo,
} from './model/index.js';

export {
  calculateXpGain,
  calculateCoinsGain,
  calculateLevelStars,
  calculateTotalStars,
  calculateRegeneratedLives,
  applyDefeatLifeLoss,
  formatCooldown,
  computeLevelReward,
  claimAttemptReward,
  grantBonus,
  consumeBonus,
  purchase,
  claimChapterChest,
  creditGiftedBonuses,
  pityBonusOffer,
  PITY_FAILURES_THRESHOLD,
} from './services/index.js';
export type {
  RegenerationResult,
  DefeatLifeLossResult,
  LevelRewardContext,
  ClaimAttemptInput,
  PurchaseItemInput,
  PityLevelContext,
} from './services/index.js';

export {
  useEconomyStore,
  setEconomyStoragePort,
  getEconomyStorage,
  setEconomyClock,
  getEconomyClock,
  toEconomyData,
} from './store/index.js';

export { useEconomy, useLives } from './hooks/index.js';

export { EconomyBar } from './components/index.js';
