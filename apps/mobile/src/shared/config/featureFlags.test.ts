import { afterEach, describe, expect, it } from 'vitest';
import {
  FEATURE_FLAG_NAMES,
  FEATURE_FLAGS,
  isFeatureEnabled,
  parseEnvFlag,
  readFeatureFlags,
  resetFeatureFlagOverrides,
  setFeatureFlagOverride,
  setFeatureFlagOverrides,
} from './featureFlags.js';

describe('featureFlags', () => {
  afterEach(() => {
    resetFeatureFlagOverrides();
  });

  it('defaults all 12 flags to false and freezes FEATURE_FLAGS', () => {
    expect(FEATURE_FLAG_NAMES).toEqual([
      'motifs',
      'sanctuaries',
      'discovery',
      'dailyPlus',
      'squareSizes',
      'onlineTerrains',
      'account',
      'league',
      'expeditions',
      'cosmetics',
      'ads',
      'rewards',
    ]);
    expect(Object.isFrozen(FEATURE_FLAGS)).toBe(true);
    for (const flag of FEATURE_FLAG_NAMES) {
      expect(FEATURE_FLAGS[flag]).toBe(false);
      expect(isFeatureEnabled(flag)).toBe(false);
    }
  });

  it('parses boolean env strings cleanly', () => {
    expect(parseEnvFlag('true')).toBe(true);
    expect(parseEnvFlag('TRUE')).toBe(true);
    expect(parseEnvFlag(' 1 ')).toBe(true);
    expect(parseEnvFlag('false')).toBe(false);
    expect(parseEnvFlag('0')).toBe(false);
    expect(parseEnvFlag('')).toBe(false);
    expect(parseEnvFlag(undefined)).toBe(false);
  });

  it('reads every VITE_FEATURE_* env variable into a frozen object', () => {
    const flags = readFeatureFlags({
      VITE_FEATURE_MOTIFS: 'true',
      VITE_FEATURE_SANCTUARIES: '1',
      VITE_FEATURE_DISCOVERY: 'TRUE',
      VITE_FEATURE_DAILY_PLUS: 'true',
      VITE_FEATURE_SQUARE_SIZES: '1',
      VITE_FEATURE_ONLINE_TERRAINS: 'true',
      VITE_FEATURE_ACCOUNT: 'true',
      VITE_FEATURE_LEAGUE: '1',
      VITE_FEATURE_EXPEDITIONS: 'true',
      VITE_FEATURE_COSMETICS: 'true',
      VITE_FEATURE_ADS: 'true',
      VITE_FEATURE_REWARDS: 'true',
    });

    expect(Object.isFrozen(flags)).toBe(true);
    for (const flag of FEATURE_FLAG_NAMES) {
      expect(flags[flag]).toBe(true);
    }
  });

  it('supports test overrides without mutating FEATURE_FLAGS', () => {
    setFeatureFlagOverride('motifs', true);
    expect(isFeatureEnabled('motifs')).toBe(true);
    expect(FEATURE_FLAGS.motifs).toBe(false);

    setFeatureFlagOverrides({ sanctuaries: true, cosmetics: true });
    expect(isFeatureEnabled('sanctuaries')).toBe(true);
    expect(isFeatureEnabled('cosmetics')).toBe(true);
    expect(isFeatureEnabled('league')).toBe(false);

    resetFeatureFlagOverrides();
    expect(isFeatureEnabled('motifs')).toBe(false);
    expect(isFeatureEnabled('sanctuaries')).toBe(false);
    expect(isFeatureEnabled('cosmetics')).toBe(false);
  });
});
