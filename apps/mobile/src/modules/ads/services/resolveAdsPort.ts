import { isFeatureEnabled } from '../../../shared/config/index.js';
import { getPlatform, type AppPlatform } from '../../../shared/platform/index.js';
import { setAdsEnabledResolver } from '../../economy/index.js';
import type { AdsPort, AdsProgressSnapshot } from '../model/index.js';
import { createAdMobAdsAdapter } from './adMobAdsAdapter.js';
import { isAdsUnlocked } from './adsGate.js';
import { createFakeAdsAdapter, readAdsE2eConfig } from './fakeAdsAdapter.js';
import { noopAdsAdapter } from './noopAdsAdapter.js';

export type AdsAdapterKind = 'admob' | 'fake' | 'noop';

export interface AdsSelectionInput {
  readonly platform: AppPlatform;
  readonly adsFlagEnabled: boolean;
  readonly isDev: boolean;
  readonly hasE2eHook: boolean;
}

export function selectAdsAdapterKind(input: AdsSelectionInput): AdsAdapterKind {
  if (input.isDev && input.hasE2eHook) return 'fake';
  if (input.platform === 'android_app' && input.adsFlagEnabled) return 'admob';
  return 'noop';
}

let cachedKind: AdsAdapterKind | null = null;
let cachedPort: AdsPort | null = null;
let testPortOverride: AdsPort | null = null;

function createPortForKind(kind: AdsAdapterKind): AdsPort {
  if (kind === 'fake') return createFakeAdsAdapter();
  if (kind === 'admob') return createAdMobAdsAdapter();
  return noopAdsAdapter;
}

export function resolveAdsPort(): AdsPort {
  if (testPortOverride) return testPortOverride;
  const kind = selectAdsAdapterKind({
    platform: getPlatform(),
    adsFlagEnabled: isFeatureEnabled('ads'),
    isDev: Boolean(import.meta.env?.DEV),
    hasE2eHook: readAdsE2eConfig() !== undefined,
  });
  if (cachedPort && cachedKind === kind) return cachedPort;
  cachedKind = kind;
  cachedPort = createPortForKind(kind);
  return cachedPort;
}

export function setAdsPortForTest(port: AdsPort | null): void {
  testPortOverride = port;
  if (port) registerAdsEconomyBridge();
}

export function resetAdsPort(): void {
  testPortOverride = null;
  cachedKind = null;
  cachedPort = null;
}

export function isAdsActiveForProgress(progress: AdsProgressSnapshot): boolean {
  return resolveAdsPort().isAvailable() && isAdsUnlocked(progress);
}

export function registerAdsEconomyBridge(): void {
  setAdsEnabledResolver((completedLevels) => isAdsActiveForProgress({ completedLevels }));
}
