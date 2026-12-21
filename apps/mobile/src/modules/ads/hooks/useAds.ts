import { useCallback, useEffect } from 'react';
import { useEconomyStore } from '../../economy/index.js';
import type {
  AdsProgressSnapshot,
  MaybeShowInterstitialInput,
  RewardedAdKind,
} from '../model/index.js';
import { isAdsUnlocked } from '../services/adsGate.js';
import { resolveAdsPort } from '../services/resolveAdsPort.js';
import { useAdsStore } from '../store/adsStore.js';

export interface UseAdsResult {
  readonly isAvailable: boolean;
  readonly isUnlocked: boolean;
  readonly rewardedReady: boolean;
  readonly canRequestAds: boolean;
  readonly offerRewarded: (kind: RewardedAdKind) => Promise<{ rewarded: boolean }>;
  readonly maybeShowInterstitial: (
    ctx: MaybeShowInterstitialInput,
  ) => Promise<{ shown: boolean; reason?: string }>;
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
}

export function useAds(): UseAdsResult {
  const completedLevels = useEconomyStore((s) => s.completedLevels);
  const isLoaded = useAdsStore((s) => s.isLoaded);
  const rewardedReady = useAdsStore((s) => s.rewardedReady);
  const consentState = useAdsStore((s) => s.consentState);
  const port = resolveAdsPort();
  const isAvailable = port.isAvailable();
  const isUnlocked = isAdsUnlocked({ completedLevels });
  const canRequestAds = Boolean(consentState?.canRequestAds ?? port.canRequestAds());

  useAdsPreloadEffects(
    { completedLevels },
    { isLoaded, isAvailable, isUnlocked, canRequestAds, rewardedReady },
  );

  const offerRewarded = useCallback(
    (kind: RewardedAdKind) => useAdsStore.getState().offerRewarded(kind, { completedLevels }),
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
    isAvailable,
    isUnlocked,
    rewardedReady,
    canRequestAds,
    offerRewarded,
    maybeShowInterstitial,
    showPrivacyOptions,
    recordLevelPlayed,
  };
}
