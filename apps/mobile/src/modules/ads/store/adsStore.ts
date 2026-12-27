import { create } from 'zustand';
import { createDefaultAdsState } from '../model/index.js';
import { syncMetaAnalyticsConsent } from '../services/metaEventsBridge.js';
import { resolveAdsPort } from '../services/resolveAdsPort.js';
import { getAdsStorage } from '../storage/adsStorage.js';
import { runMaybeShowInterstitial, runPreloadInterstitial } from './adsInterstitialActions.js';
import { runWatchRewarded } from './adsRewardedActions.js';
import {
  ensureAdsLoaded,
  resetAdsPendingStateOp,
  runLoadAds,
  runOfferRewarded,
  runPreloadRewarded,
  runPrepareConsent,
  runRecordLevelPlayed,
  runSyncUnlock,
  type AdsStoreState,
} from './adsStoreActions.js';

const INITIAL_STORE_FLAGS = {
  isLoaded: false,
  consentState: null,
  rewardedReady: false,
  rewardedLoading: false,
  rewardedShowing: false,
  rewardedUnavailable: false,
  interstitialReady: false,
  interstitialLoading: false,
  interstitialShowing: false,
  sessionLevelsPlayed: 0,
} as const;

export const useAdsStore = create<AdsStoreState>((set, get) => {
  const ctx = { get, set };
  return {
    ...INITIAL_STORE_FLAGS,
    adsState: createDefaultAdsState(''),
    load: () => runLoadAds(ctx),
    prepareConsent: () => runPrepareConsent(ctx),
    showPrivacyOptions: async () => {
      await resolveAdsPort().showPrivacyOptions();
      await syncMetaAnalyticsConsent();
    },
    syncUnlock: (progress, options) => runSyncUnlock(ctx, progress, options),
    preloadRewarded: () => runPreloadRewarded(ctx),
    preloadInterstitial: () => runPreloadInterstitial(ctx),
    recordLevelPlayed: (progress) => runRecordLevelPlayed(ctx, progress),
    watchRewarded: (input) => runWatchRewarded(ctx, input, runPreloadRewarded),
    offerRewarded: (kind, progress) => runOfferRewarded(ctx, kind, progress),
    maybeShowInterstitial: (input, progress) =>
      runMaybeShowInterstitial(ctx, input, progress, () => ensureAdsLoaded(ctx)),
    async reset() {
      resetAdsPendingStateOp();
      await getAdsStorage().reset();
      set({ ...INITIAL_STORE_FLAGS, adsState: createDefaultAdsState('') });
    },
  };
});
