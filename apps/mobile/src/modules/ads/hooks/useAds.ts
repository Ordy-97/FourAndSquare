import { useCallback, useEffect } from 'react';
import { useEconomyStore } from '../../economy/index.js';
import type {
  AdsProgressSnapshot,
  AdsState,
  MaybeShowInterstitialInput,
  RewardedAdKind,
} from '../model/index.js';
import { isAdsUnlocked } from '../services/adsGate.js';
import { resolveAdsPort } from '../services/resolveAdsPort.js';
import { useAdsStore } from '../store/adsStore.js';
import type { WatchRewardedInput, WatchRewardedResult } from '../store/adsStoreActions.js';

export interface UseAdsResult {
  readonly isAvailable: boolean;
  readonly isUnlocked: boolean;
  readonly rewardedReady: boolean;
  readonly rewardedLoading: boolean;
  readonly rewardedShowing: boolean;
  readonly rewardedUnavailable: boolean;
  readonly canRequestAds: boolean;
  readonly adsState: AdsState;
  readonly offerRewarded: (kind: RewardedAdKind) => Promise<{ rewarded: boolean }>;
  readonly watchRewarded: (
    input: Omit<WatchRewardedInput, 'progress'>,
  ) => Promise<WatchRewardedResult>;
  readonly maybeShowInterstitial: (
    ctx: MaybeShowInterstitialInput,
  ) => Promise<{
    readonly shown: boolean;
    readonly reason?: string;
    readonly backgrounded?: boolean;
  }>;
  readonly showPrivacyOptions: () => Promise<void>;
  readonly recordLevelPlayed: () => Promise<void>;
}

function useAdsPreloadEffects(
  progress: AdsProgressSnapshot,
  flags: {
    readonly isLoaded: boolean;
    readonly isAvailable: boolean;
    readonly isUnlocked: boolean;
    readonly canRequestAds: boolean;
    readonly rewardedReady: boolean;
    readonly interstitialReady: boolean;
  },
): void {
  useEffect(() => {
    if (!flags.isAvailable || flags.isLoaded) return;
    void useAdsStore.getState().load();
  }, [flags.isAvailable, flags.isLoaded]);

  useEffect(() => {
    if (!flags.isLoaded || !flags.isUnlocked) return;
    void useAdsStore.getState().syncUnlock(progress);
  }, [flags.isLoaded, flags.isUnlocked, progress]);

  useEffect(() => {
    if (!flags.isAvailable || !flags.isUnlocked || !flags.canRequestAds || flags.rewardedReady) {
      return;
    }
    void useAdsStore.getState().preloadRewarded();
  }, [flags.canRequestAds, flags.isAvailable, flags.isUnlocked, flags.rewardedReady]);

  useEffect(() => {
    if (
      !flags.isAvailable ||
      !flags.isUnlocked ||
      !flags.canRequestAds ||
      flags.interstitialReady
    ) {
      return;
    }
    void useAdsStore.getState().preloadInterstitial();
  }, [flags.canRequestAds, flags.isAvailable, flags.isUnlocked, flags.interstitialReady]);
}

function useAdsCallbacks(completedLevels: AdsProgressSnapshot['completedLevels']) {
  const offerRewarded = useCallback(
    (kind: RewardedAdKind) => useAdsStore.getState().offerRewarded(kind, { completedLevels }),
    [completedLevels],
  );
  const watchRewarded = useCallback(
    (input: Omit<WatchRewardedInput, 'progress'>) =>
      useAdsStore.getState().watchRewarded({ ...input, progress: { completedLevels } }),
    [completedLevels],
  );
  const maybeShowInterstitial = useCallback(
    (ctx: MaybeShowInterstitialInput) =>
      useAdsStore.getState().maybeShowInterstitial(ctx, { completedLevels }),
    [completedLevels],
  );
  const showPrivacyOptions = useCallback(() => useAdsStore.getState().showPrivacyOptions(), []);
  const recordLevelPlayed = useCallback(
    () => useAdsStore.getState().recordLevelPlayed({ completedLevels }),
    [completedLevels],
  );
  return {
    offerRewarded,
    watchRewarded,
    maybeShowInterstitial,
    showPrivacyOptions,
    recordLevelPlayed,
  };
}

export function useAds(): UseAdsResult {
  const completedLevels = useEconomyStore((s) => s.completedLevels);
  const s = useAdsStore();
  const port = resolveAdsPort();
  const isAvailable = port.isAvailable();
  const isUnlocked = isAdsUnlocked({ completedLevels });
  const canRequestAds = Boolean(s.consentState?.canRequestAds ?? port.canRequestAds());
  useAdsPreloadEffects(
    { completedLevels },
    {
      isLoaded: s.isLoaded,
      isAvailable,
      isUnlocked,
      canRequestAds,
      rewardedReady: s.rewardedReady,
      interstitialReady: s.interstitialReady,
    },
  );
  const callbacks = useAdsCallbacks(completedLevels);
  return {
    isAvailable,
    isUnlocked,
    rewardedReady: s.rewardedReady,
    rewardedLoading: s.rewardedLoading,
    rewardedShowing: s.rewardedShowing,
    rewardedUnavailable: s.rewardedUnavailable,
    canRequestAds,
    adsState: s.adsState,
    ...callbacks,
  };
}
