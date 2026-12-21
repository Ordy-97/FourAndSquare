import type { AdMobPlugin, MaxAdContentRating } from '@capacitor-community/admob';
import type { AdUnitIds } from '../config/adsConfig.js';

export interface AdMobModuleShape {
  readonly AdMob: AdMobPlugin;
  readonly MaxAdContentRating: typeof MaxAdContentRating;
  readonly RewardAdPluginEvents: {
    readonly Rewarded: string;
    readonly Dismissed: string;
    readonly FailedToShow: string;
    readonly AdImpression: string;
  };
  readonly InterstitialAdPluginEvents: {
    readonly AdImpression: string;
  };
}

export interface AdMobAdapterOptions {
  readonly loadModule?: () => Promise<AdMobModuleShape>;
  readonly adUnitIds?: AdUnitIds;
  readonly testingDevices?: readonly string[];
  readonly isDev?: boolean;
  readonly loadTimeoutMs?: number;
}

export interface AdMobRuntimeState {
  initialized: boolean;
  consentAllowsAds: boolean;
  lastRewardedPlacement: string;
}

export interface ResolvedAdapterConfig {
  readonly loadModule: () => Promise<AdMobModuleShape>;
  readonly adUnitIds: AdUnitIds;
  readonly testingDevices: readonly string[];
  readonly isDev: boolean;
  readonly loadTimeoutMs: number;
}

export function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('ad_load_timeout')), timeoutMs);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err: unknown) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

type GenericAddListener = (
  eventName: string,
  listenerFunc: () => void,
) => Promise<{ remove: () => Promise<void> }>;

export async function runRewardedShow(
  mod: AdMobModuleShape,
  adId: string,
): Promise<{ readonly rewarded: boolean }> {
  let earned = false;
  const addListener = mod.AdMob.addListener as unknown as GenericAddListener;
  const handles = await Promise.all([
    addListener(mod.RewardAdPluginEvents.Rewarded, () => {
      earned = true;
    }),
    addListener(mod.RewardAdPluginEvents.Dismissed, () => undefined),
    addListener(mod.RewardAdPluginEvents.FailedToShow, () => undefined),
  ]);
  try {
    await mod.AdMob.showRewardVideoAd({ adId });
    return { rewarded: earned };
  } catch {
    return { rewarded: false };
  } finally {
    await Promise.all(handles.map((h) => h.remove().catch(() => undefined)));
  }
}

function createRewardedOps(
  ensureSdk: () => Promise<AdMobModuleShape>,
  cfg: ResolvedAdapterConfig,
  state: AdMobRuntimeState,
) {
  return {
    async loadRewarded(): Promise<boolean> {
      if (!state.consentAllowsAds) return false;
      try {
        const mod = await ensureSdk();
        await mod.AdMob.prepareRewardVideoAd({
          adId: cfg.adUnitIds.rewarded,
          isTesting: cfg.isDev,
        });
        return true;
      } catch {
        return false;
      }
    },
    async showRewarded(placement: string): Promise<{ readonly rewarded: boolean }> {
      if (!state.consentAllowsAds) return { rewarded: false };
      state.lastRewardedPlacement = placement;
      try {
        return await runRewardedShow(await ensureSdk(), cfg.adUnitIds.rewarded);
      } catch {
        return { rewarded: false };
      }
    },
  };
}

function createInterstitialOps(
  ensureSdk: () => Promise<AdMobModuleShape>,
  cfg: ResolvedAdapterConfig,
  state: AdMobRuntimeState,
) {
  return {
    async loadInterstitial(): Promise<boolean> {
      if (!state.consentAllowsAds) return false;
      try {
        const mod = await ensureSdk();
        await withTimeout(
          mod.AdMob.prepareInterstitial({ adId: cfg.adUnitIds.interstitial, isTesting: cfg.isDev }),
          cfg.loadTimeoutMs,
        );
        return true;
      } catch {
        return false;
      }
    },
    async showInterstitial(): Promise<{ readonly shown: boolean }> {
      if (!state.consentAllowsAds) return { shown: false };
      try {
        const mod = await ensureSdk();
        await mod.AdMob.showInterstitial({ adId: cfg.adUnitIds.interstitial });
        return { shown: true };
      } catch {
        return { shown: false };
      }
    },
  };
}

export function createAdFormatOps(
  ensureSdk: () => Promise<AdMobModuleShape>,
  cfg: ResolvedAdapterConfig,
  state: AdMobRuntimeState,
) {
  return {
    ...createRewardedOps(ensureSdk, cfg, state),
    ...createInterstitialOps(ensureSdk, cfg, state),
  };
}
