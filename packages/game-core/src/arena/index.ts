export {
  ARENA_STAKE_TIER_IDS,
  ARENA_STAKED_TIER_IDS,
  ARENA_STAKE_TIERS,
  ARENA_WELCOME_CHEST_COINS,
  ARENA_ONLINE_UNLOCK_XP,
  ARENA_FRIENDLY_DAILY_XP_CAP_MATCHES,
  ARENA_CODE_LENGTH,
  ARENA_CODE_ALPHABET,
  ARENA_TURN_TIMER_OPTIONS,
  ARENA_DEFAULT_TURN_SECONDS,
  ARENA_GRID_SIZE_OPTIONS,
  ARENA_DEFAULT_GRID_SIZE,
  ARENA_TARGET_SCORE_OPTIONS,
  ARENA_DEFAULT_TARGET_SCORE,
  ARENA_MAX_CONSECUTIVE_TIMEOUTS,
  ARENA_RECONNECT_GRACE_SECONDS,
  ARENA_CHAT_BUBBLE_MS,
  ARENA_CHAT_COOLDOWN_MS,
  ARENA_QUICK_CHAT_IDS,
  ARENA_END_REASONS,
  arenaStakeTierSchema,
  arenaQuickChatIdSchema,
  arenaEndReasonSchema,
  arenaRoomConfigSchema,
} from './config.js';
export type {
  ArenaStakeTierId,
  ArenaStakedTierId,
  ArenaGridSize,
  ArenaStakeTier,
  ArenaQuickChatId,
  ArenaEndReason,
  ArenaRoomConfig,
} from './config.js';
export {
  ONLINE_TERRAIN_IDS,
  PRESET_TERRAIN_IDS,
  MIN_TERRAIN_DIM,
  MAX_TERRAIN_ROWS,
  MAX_TERRAIN_COLS,
  MIN_APP_VERSION_ONLINE_TERRAINS,
  TODO_SPEC_TERRAIN_DURATION_MINUTES,
  ONLINE_TERRAIN_PRESETS,
  onlineTerrainIdSchema,
  customTerrainSchema,
  toLegacyGridSize,
  resolveArenaTerrain,
  isTerrainClientSupported,
} from './terrains.js';
export type {
  OnlineTerrainId,
  PresetTerrainId,
  OnlineTerrainPreset,
  ResolvedTerrain,
} from './terrains.js';
export { generateRoomCode, normalizeRoomCode, isValidRoomCode } from './roomCode.js';
export {
  canAffordArenaTier,
  computeArenaSettlement,
  computeFriendlyDailyXpGain,
} from './settlement.js';
export type {
  ArenaAffordabilityResult,
  PlayerSettlement,
  ArenaSettlement,
  SettlementInput,
} from './settlement.js';
export { buildArenaLevelConfig, applyArenaTimeout, resetPlayerTimeouts } from './matchRules.js';
export type { ArenaTimeoutResult } from './matchRules.js';
