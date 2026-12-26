import { create } from 'zustand';
import { createDefaultAdsState } from '../model/index.js';
import { resolveAdsPort } from '../services/resolveAdsPort.js';
import { getAdsStorage } from '../storage/adsStorage.js';
import { runWatchRewarded } from './adsRewardedActions.js';
import {
  runLoadAds,
  runMaybeShowInterstitial,
  runOfferRewarded,
  runPreloadRewarded,
  runPrepareConsent,
  runRecordLevelPlayed,
  runSyncUnlock,
  type AdsStoreState,
} from './adsStoreActions.js';

export const useAdsStore = create<AdsStoreState>((set, get) => {
  const ctx = { get, set };
  return {
    isLoaded: false,
    adsState: createDefaultAdsState(''),
    consentState: null,
    rewardedReady: false,
    rewardedLoading: false,
    rewardedShowing: false,
    rewardedUnavailable: false,
    sessionLevelsPlayed: 0,
    load: () => runLoadAds(ctx),
    prepareConsent: () => runPrepareConsent(ctx),
    showPrivacyOptions: () => resolveAdsPort().showPrivacyOptions(),
    syncUnlock: (progress) => runSyncUnlock(ctx, progress),
    preloadRewarded: () => runPreloadRewarded(ctx),
    recordLevelPlayed: (progress) => runRecordLevelPlayed(ctx, progress),
    watchRewarded: (input) => runWatchRewarded(ctx, input, runPreloadRewarded),
    offerRewarded: (kind, progress) => runOfferRewarded(ctx, kind, progress),
    maybeShowInterstitial: (input, progress) => runMaybeShowInterstitial(ctx, input, progress),
    async reset() {
      await getAdsStorage().reset();
      set({
        isLoaded: false,
        adsState: createDefaultAdsState(''),
        consentState: null,
        rewardedReady: false,
        rewardedLoading: false,
        rewardedShowing: false,
        rewardedUnavailable: false,
        sessionLevelsPlayed: 0,
      });
    },
  };
});
