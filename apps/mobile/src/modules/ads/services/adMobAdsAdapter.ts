import { ADS_CONFIG, resolveAdUnitIds, resolveTestingDevices } from '../config/adsConfig.js';
import type { AdsPort, ConsentState, PaidAdEvent } from '../model/index.js';
import { runPrivacyOptionsFlow, runUmpConsentFlow } from './adMobConsentHelpers.js';
import { createPaidEventsTracker } from './adMobPaidEvents.js';
import {
  createAdFormatOps,
  type AdMobAdapterOptions,
  type AdMobModuleShape,
  type AdMobRuntimeState,
  type ResolvedAdapterConfig,
} from './adMobShowHelpers.js';

export type { AdMobAdapterOptions, AdMobModuleShape };

const defaultLoadModule = async (): Promise<AdMobModuleShape> => {
  const mod = await import('@capacitor-community/admob');
  return mod as unknown as AdMobModuleShape;
};

function buildSdkLoader(
  cfg: ResolvedAdapterConfig,
  state: AdMobRuntimeState,
  paidEvents: ReturnType<typeof createPaidEventsTracker>,
): () => Promise<AdMobModuleShape> {
  return async () => {
    const mod = await cfg.loadModule();
    if (!state.initialized) {
      await mod.AdMob.initialize({
        maxAdContentRating: mod.MaxAdContentRating.Teen,
        testingDevices: [...cfg.testingDevices],
        initializeForTesting: cfg.isDev || cfg.testingDevices.length > 0,
      });
      state.initialized = true;
    }
    await paidEvents.ensureAttached(mod.AdMob, {
      rewardedImpressionEvent: mod.RewardAdPluginEvents.AdImpression,
      interstitialImpressionEvent: mod.InterstitialAdPluginEvents.AdImpression,
    });
    return mod;
  };
}

export function createAdMobAdsAdapter(options: AdMobAdapterOptions = {}): AdsPort {
  const env = (import.meta.env ?? {}) as Readonly<Record<string, string | undefined>>;
  const isDev = options.isDev ?? Boolean(import.meta.env?.DEV);
  const cfg: ResolvedAdapterConfig = {
    loadModule: options.loadModule ?? defaultLoadModule,
    adUnitIds: options.adUnitIds ?? resolveAdUnitIds(env, isDev),
    testingDevices: options.testingDevices ?? resolveTestingDevices(env),
    isDev,
    loadTimeoutMs: options.loadTimeoutMs ?? ADS_CONFIG.interstitial.loadTimeoutMs,
  };
  const state: AdMobRuntimeState = {
    initialized: false,
    consentAllowsAds: false,
    lastRewardedPlacement: 'rewarded',
  };
  const paidEvents = createPaidEventsTracker(() => state.lastRewardedPlacement);
  const ensureSdk = buildSdkLoader(cfg, state, paidEvents);

  return {
    isAvailable: () => true,
    canRequestAds: () => state.consentAllowsAds,
    async prepareConsent(): Promise<ConsentState> {
      const mod = await ensureSdk();
      const consent = await runUmpConsentFlow(mod.AdMob, cfg.testingDevices);
      state.consentAllowsAds = consent.canRequestAds;
      return consent;
    },
    async showPrivacyOptions(): Promise<void> {
      const mod = await ensureSdk();
      const updated = await runPrivacyOptionsFlow(mod.AdMob, cfg.testingDevices);
      if (updated) state.consentAllowsAds = updated.canRequestAds;
    },
    ...createAdFormatOps(ensureSdk, cfg, state),
    onPaidEvent: (cb: (e: PaidAdEvent) => void) => paidEvents.subscribe(cb),
  };
}
