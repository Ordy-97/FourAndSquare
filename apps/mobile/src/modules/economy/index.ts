export {
  MAX_LIVES,
  LIFE_REGEN_MINUTES,
  LIFE_REGEN_INTERVAL_MS,
  COINS_PER_FIRST_WIN,
  XP_PER_LEVEL_FACTOR,
  ONLINE_UNLOCK_LEVEL,
  ONLINE_UNLOCK_XP,
  INITIAL_LIVES,
} from './config/index.js';

export { levelRecordSchema, economyDataSchema, defaultEconomyData } from './model/index.js';
export type { EconomyState, EconomyData, LevelRecord, LivesDisplayInfo } from './model/index.js';

export {
  calculateXpGain,
  calculateCoinsGain,
  calculateLevelStars,
  calculateTotalStars,
  calculateRegeneratedLives,
  applyDefeatLifeLoss,
  formatCooldown,
} from './services/index.js';
export type { RegenerationResult, DefeatLifeLossResult } from './services/index.js';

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
