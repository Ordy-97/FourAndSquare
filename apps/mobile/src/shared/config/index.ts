export {
  APP_ID,
  APP_NAME,
  APP_VERSION,
  LINK_DOMAIN,
  LEGACY_WEB_HOSTS,
  APP_BASE_URL,
  SUPPORT_EMAIL,
  PLAY_STORE_URL,
} from './appConfig.js';
export {
  FEATURE_FLAG_NAMES,
  FEATURE_FLAGS,
  parseEnvFlag,
  readFeatureFlags,
  isFeatureEnabled,
  setFeatureFlagOverride,
  setFeatureFlagOverrides,
  resetFeatureFlagOverrides,
} from './featureFlags.js';
export type { FeatureFlagName, FeatureFlags } from './featureFlags.js';
