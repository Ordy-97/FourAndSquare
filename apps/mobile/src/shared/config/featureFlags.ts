export const FEATURE_FLAG_NAMES = [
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
] as const;

export type FeatureFlagName = (typeof FEATURE_FLAG_NAMES)[number];
export type FeatureFlags = Readonly<Record<FeatureFlagName, boolean>>;

const FEATURE_ENV_KEYS: Readonly<Record<FeatureFlagName, string>> = {
  motifs: 'VITE_FEATURE_MOTIFS',
  sanctuaries: 'VITE_FEATURE_SANCTUARIES',
  discovery: 'VITE_FEATURE_DISCOVERY',
  dailyPlus: 'VITE_FEATURE_DAILY_PLUS',
  squareSizes: 'VITE_FEATURE_SQUARE_SIZES',
  onlineTerrains: 'VITE_FEATURE_ONLINE_TERRAINS',
  account: 'VITE_FEATURE_ACCOUNT',
  league: 'VITE_FEATURE_LEAGUE',
  expeditions: 'VITE_FEATURE_EXPEDITIONS',
  cosmetics: 'VITE_FEATURE_COSMETICS',
  ads: 'VITE_FEATURE_ADS',
  rewards: 'VITE_FEATURE_REWARDS',
};

export function parseEnvFlag(raw: string | undefined): boolean {
  if (typeof raw !== 'string') return false;
  const normalized = raw.trim().toLowerCase();
  return normalized === 'true' || normalized === '1';
}

export function readFeatureFlags(
  env: Readonly<Record<string, string | undefined>> = {},
): FeatureFlags {
  const entries = FEATURE_FLAG_NAMES.map((flag) => [
    flag,
    parseEnvFlag(env[FEATURE_ENV_KEYS[flag]]),
  ]);
  return Object.freeze(Object.fromEntries(entries) as Record<FeatureFlagName, boolean>);
}

function getViteEnv(): Readonly<Record<string, string | undefined>> {
  return (import.meta.env ?? {}) as Readonly<Record<string, string | undefined>>;
}

export const FEATURE_FLAGS: FeatureFlags = readFeatureFlags(getViteEnv());

const testOverrides = new Map<FeatureFlagName, boolean>();

function readDevStorageOverride(flag: FeatureFlagName): boolean | undefined {
  if (!import.meta.env?.DEV || typeof window === 'undefined') return undefined;
  try {
    const raw = window.localStorage.getItem('fas_dev_feature_flags');
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return typeof parsed[flag] === 'boolean' ? parsed[flag] : undefined;
  } catch {
    return undefined;
  }
}

export function isFeatureEnabled(flag: FeatureFlagName): boolean {
  const override = testOverrides.get(flag);
  if (override !== undefined) return override;
  const devOverride = readDevStorageOverride(flag);
  return devOverride ?? FEATURE_FLAGS[flag];
}

export function setFeatureFlagOverride(flag: FeatureFlagName, enabled: boolean): void {
  testOverrides.set(flag, enabled);
}

export function setFeatureFlagOverrides(
  overrides: Partial<Record<FeatureFlagName, boolean>>,
): void {
  for (const flag of FEATURE_FLAG_NAMES) {
    const value = overrides[flag];
    if (typeof value === 'boolean') {
      testOverrides.set(flag, value);
    }
  }
}

export function resetFeatureFlagOverrides(): void {
  testOverrides.clear();
}
