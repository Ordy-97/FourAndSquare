export const ADS_STORAGE_KEY = 'fourandsquare:ads:v1';
export const ADS_STORAGE_SCHEMA_VERSION = 1;

export const META_EVENTS_STORAGE_KEY = 'fourandsquare:meta_events:v1';
export const META_EVENTS_SCHEMA_VERSION = 1;
export const META_MILESTONE_LEVELS = Object.freeze([3, 5, 10] as const);
export const META_REQUIRED_TCF_PURPOSES = Object.freeze([1, 7] as const);

export const ADMOB_TEST_APP_ID = 'ca-app-pub-3940256099942544~3347511713';
export const ADMOB_TEST_REWARDED_ID = 'ca-app-pub-3940256099942544/5224354917';
export const ADMOB_TEST_INTERSTITIAL_ID = 'ca-app-pub-3940256099942544/1033173712';

const MS_PER_MINUTE = 60 * 1000;

export const ADS_CONFIG = Object.freeze({
  unlockAfterChapterId: 'chapter-1',
  unlockAfterLevelId: 'level-6',
  unlockAfterLevelNumber: 6,
  rewarded: Object.freeze({
    livesPerDay: 5,
    doubleCoinsPerDay: 6,
    totalPerDay: 12,
  }),
  interstitial: Object.freeze({
    firstAfterLevelsPlayed: 3,
    everyLevelsPlayed: 3,
    minIntervalMs: 4 * MS_PER_MINUTE,
    graceAfterRewardedMs: 5 * MS_PER_MINUTE,
    maxPerDay: 6,
    loadTimeoutMs: 2000,
  }),
});

export interface AdUnitIds {
  readonly rewarded: string;
  readonly interstitial: string;
}

export interface AdMobEnvInput {
  readonly VITE_ADMOB_REWARDED_ID?: string;
  readonly VITE_ADMOB_INTERSTITIAL_ID?: string;
  readonly VITE_ADMOB_TEST_DEVICES?: string;
}

function pickAdUnitId(raw: string | undefined, fallback: string): string {
  const trimmed = typeof raw === 'string' ? raw.trim() : '';
  return trimmed.length > 0 ? trimmed : fallback;
}

export function resolveAdUnitIds(env: AdMobEnvInput = {}, isDev = false): AdUnitIds {
  if (isDev) {
    return {
      rewarded: ADMOB_TEST_REWARDED_ID,
      interstitial: ADMOB_TEST_INTERSTITIAL_ID,
    };
  }
  return {
    rewarded: pickAdUnitId(env.VITE_ADMOB_REWARDED_ID, ADMOB_TEST_REWARDED_ID),
    interstitial: pickAdUnitId(env.VITE_ADMOB_INTERSTITIAL_ID, ADMOB_TEST_INTERSTITIAL_ID),
  };
}

export function resolveTestingDevices(env: AdMobEnvInput = {}): readonly string[] {
  const raw = env.VITE_ADMOB_TEST_DEVICES;
  if (typeof raw !== 'string' || raw.trim().length === 0) return [];
  return raw
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}
