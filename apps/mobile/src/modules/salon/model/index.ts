export {
  DEFAULT_CHRONO_SECONDS,
  DEFAULT_FAT_TARGET,
  DEFAULT_GRID_SIZE,
  DEFAULT_PLAYER1_NAME,
  DEFAULT_PLAYER2_NAME,
  MAX_PLAYER_NAME_LENGTH,
  SALON_AI_LEVELS,
  SALON_CHRONO_OPTIONS,
  SALON_GRID_SIZE_OPTIONS,
  SALON_LOCAL_MODES,
  SALON_MATCH_TYPES,
  SALON_SCORE_OPTIONS,
} from './constants.js';

export {
  DEFAULT_SALON_CONFIG,
  SALON_STORAGE_KEY,
  SALON_STORAGE_VERSION,
  salonConfigSchema,
} from './schema.js';
export { salonMigrations } from './migrations.js';

export type { SalonAiLevel, SalonConfig, SalonLocalMode, SalonMatchType } from './types.js';
