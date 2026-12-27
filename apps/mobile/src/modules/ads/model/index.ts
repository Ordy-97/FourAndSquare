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
  AdsE2eRewardedOutcome,
  AdsE2eInterstitialOutcome,
  AdsE2eCallEntry,
  AdsE2eConfig,
} from './types.js';
export type {
  TcfConsentSnapshot,
  MetaConsentReason,
  MetaConsentDecision,
  AdImpressionMetaInput,
  MetaEventParams,
  AnalyticsAdsPort,
  MetaEventsHistory,
} from './metaTypes.js';

export {
  adsDailyCountsSchema,
  adsStateSchema,
  DEFAULT_ADS_DAILY_COUNTS,
  createDefaultAdsState,
} from './schema.js';
