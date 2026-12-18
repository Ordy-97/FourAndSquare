export { SalonScreen } from './components/index.js';
export type { SalonAiLevel, SalonConfig, SalonLocalMode, SalonMatchType } from './model/index.js';
export {
  DEFAULT_CHRONO_SECONDS,
  DEFAULT_FAT_TARGET,
  DEFAULT_GRID_SIZE,
  DEFAULT_SALON_CONFIG,
  SALON_AI_LEVELS,
  SALON_CHRONO_OPTIONS,
  SALON_GRID_SIZE_OPTIONS,
  SALON_LOCAL_MODES,
  SALON_MATCH_TYPES,
  SALON_SCORE_OPTIONS,
  SALON_STORAGE_KEY,
  SALON_STORAGE_VERSION,
  salonConfigSchema,
  salonMigrations,
} from './model/index.js';
export { loadSalonConfig, saveSalonConfig, setSalonStoragePort } from './storage/index.js';
export {
  buildSalonLevelConfig,
  describeSalonModeSummary,
  resolveSalonAiTier,
} from './services/index.js';
