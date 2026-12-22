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
  REWARDS_CONFIG,
  CHAPTER_UNLOCK_CONFIG,
  getChapterUnlockThreshold,
} from './config/index.js';
export type { RewardsConfig, ChapterUnlockThreshold } from './config/index.js';

export {
  levelRecordSchema,
  bonusInventorySchema,
  defaultBonusInventory,
  adRewardsClaimedSchema,
  defaultAdRewardsClaimed,
  economyDataSchema,
  defaultEconomyData,
  economyMigrations,
} from './model/index.js';
export type {
  EconomyState,
  EconomyData,
  LevelRecord,
  BonusInventory,
  AdRewardsClaimed,
  LivesDisplayInfo,
} from './model/index.js';

export {
  calculateXpGain,
  calculateCoinsGain,
  calculateLevelStars,
  calculateTotalStars,
  getLifeRegenIntervalMs,
  calculateRegeneratedLives,
  applyDefeatLifeLoss,
  formatCooldown,
  formatFullRecharge,
  grantAdLife,
  refundDefeatLife,
  doubleVictoryCoins,
  doubleChestCoins,
  computeLevelReward,
  claimAttemptReward,
  grantBonus,
  consumeBonus,
  purchase,
  claimChapterChest,
  creditGiftedBonuses,
  pityBonusOffer,
  PITY_FAILURES_THRESHOLD,
  creditReward,
} from './services/index.js';
export type {
  LifeRegenIntervalOptions,
  RegenerationResult,
  DefeatLifeLossResult,
  VictoryRewardContext,
  GrantAdLifeResult,
  RefundDefeatLifeResult,
  DoubleVictoryCoinsResult,
  DoubleChestCoinsResult,
  LevelRewardContext,
  ClaimAttemptInput,
  PurchaseItemInput,
  PityLevelContext,
  CreditRewardInput,
  CreditRewardResult,
} from './services/index.js';

export {
  useEconomyStore,
  setEconomyStoragePort,
  getEconomyStorage,
  setEconomyClock,
  getEconomyClock,
  toEconomyData,
  setAdsEnabledResolver,
  resetAdsEnabledResolver,
  resolveLifeRegenIntervalMs,
  registerBonusConsumedListener,
} from './store/index.js';
export type { AdsEnabledResolver, BonusConsumedListener } from './store/index.js';

export { useEconomy, useLives } from './hooks/index.js';

export { EconomyBar } from './components/index.js';
