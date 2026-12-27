export {
  ADS_CONFIG,
  ADS_STORAGE_KEY,
  META_EVENTS_STORAGE_KEY,
  META_MILESTONE_LEVELS,
  META_REQUIRED_TCF_PURPOSES,
  ADMOB_TEST_APP_ID,
  ADMOB_TEST_REWARDED_ID,
  ADMOB_TEST_INTERSTITIAL_ID,
  resolveAdUnitIds,
  resolveTestingDevices,
} from './config/adsConfig.js';
export type { AdUnitIds, AdMobEnvInput } from './config/adsConfig.js';

export type {
  AdFormat,
  RewardedAdKind,
  ConsentStatus,
  ConsentState,
  PaidAdEvent,
  AdsPort,
  AdsDailyCounts,
  AdsState,
  AdsProgressSnapshot,
  AdsGateRejectionReason,
  AdsGateDecision,
  InterstitialContext,
  InterstitialGameMode,
  MaybeShowInterstitialInput,
  TcfConsentSnapshot,
  MetaConsentReason,
  MetaConsentDecision,
  AdImpressionMetaInput,
  MetaEventParams,
  AnalyticsAdsPort,
  MetaEventsHistory,
  AdsE2eRewardedOutcome,
  AdsE2eInterstitialOutcome,
  AdsE2eCallEntry,
  AdsE2eConfig,
} from './model/index.js';

export {
  toLocalDayKey,
  normalizeAdsStateForDay,
  isAdsUnlocked,
  canOfferRewarded,
  canShowInterstitial,
  syncUnlockState,
  recordAdventureLevelPlayed,
  recordRewardedShown,
  recordInterstitialShown,
} from './services/adsGate.js';
export { noopAdsAdapter } from './services/noopAdsAdapter.js';
export { createFakeAdsAdapter, readAdsE2eConfig } from './services/fakeAdsAdapter.js';
export { createAdMobAdsAdapter } from './services/adMobAdsAdapter.js';
export {
  selectAdsAdapterKind,
  resolveAdsPort,
  isAdsActiveForProgress,
  registerAdsEconomyBridge,
  setAdsPortForTest,
  resetAdsPort,
} from './services/resolveAdsPort.js';
export type { AdsAdapterKind, AdsSelectionInput } from './services/resolveAdsPort.js';
export { useAdsStore } from './store/adsStore.js';
export { useAds } from './hooks/useAds.js';
export type { UseAdsResult } from './hooks/useAds.js';
export {
  useAdsStartupConsent,
  resetAdsStartupConsentForTest,
} from './hooks/useAdsStartupConsent.js';
export { SettingsAdsPrivacySection } from './components/SettingsAdsPrivacySection.js';
export { RewardedAdButton } from './components/RewardedAdButton.js';
export type { RewardedAdButtonProps } from './components/RewardedAdButton.js';
export type {
  RewardedButtonKind,
  RewardedButtonState,
  RewardedAdOutcome,
} from './services/rewardedAdService.js';
export { pauseAudioForAd, resumeAudioAfterAd } from './services/adAudioBridge.js';
export { hasTcfPurposeConsent, evaluateMetaConsent } from './services/metaConsent.js';
export {
  noopAnalyticsAdsAdapter,
  createNativeMetaAnalyticsAdapter,
  resolveAnalyticsAdsPort,
  setAnalyticsAdsPortForTest,
  resetAnalyticsAdsPort,
} from './services/metaAnalyticsAdapter.js';
export {
  syncMetaAnalyticsConsent,
  trackMetaTutorialCompleted,
  trackMetaLevelAchieved,
  hasKnownAdRevenue,
  handlePaidAdEvent,
  registerAdsPaidEventsBridge,
  resetAdsPaidEventsBridgeForTest,
} from './services/metaEventsBridge.js';
export {
  getMetaEventsStorage,
  setMetaEventsStoragePort,
  resetMetaEventsStoragePort,
} from './storage/metaEventsStorage.js';
