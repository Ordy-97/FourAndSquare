export type AdFormat = 'rewarded' | 'interstitial';

export type RewardedAdKind = 'lives' | 'doubleCoins';

export type ConsentStatus = 'unknown' | 'not_required' | 'required' | 'obtained';

export interface ConsentState {
  readonly status: ConsentStatus;
  readonly canRequestAds: boolean;
  readonly privacyOptionsRequired: boolean;
  readonly formShown?: boolean;
}

export interface PaidAdEvent {
  readonly format: AdFormat;
  readonly placement: string;
  readonly valueMicros: number;
  readonly currency: string;
}

export interface AdsPort {
  isAvailable(): boolean;
  prepareConsent(): Promise<ConsentState>;
  canRequestAds(): boolean;
  showPrivacyOptions(): Promise<void>;
  loadRewarded(): Promise<boolean>;
  showRewarded(placement: string): Promise<{ readonly rewarded: boolean }>;
  loadInterstitial(): Promise<boolean>;
  showInterstitial(): Promise<{ readonly shown: boolean }>;
  onPaidEvent(cb: (e: PaidAdEvent) => void): () => void;
}

export interface AdsDailyCounts {
  readonly rewardedLives: number;
  readonly rewardedDoubleCoins: number;
  readonly rewardedTotal: number;
  readonly interstitials: number;
}

export interface AdsState {
  readonly dayKey: string;
  readonly dailyCounts: AdsDailyCounts;
  readonly lastInterstitialAt: number | null;
  readonly lastRewardedAt: number | null;
  readonly levelsPlayedSinceUnlock: number;
  readonly levelsSinceLastInterstitial: number;
  readonly unlockedAt: number | null;
}

export interface AdsProgressSnapshot {
  readonly completedLevels: Readonly<Record<string, { readonly stars: number } | undefined>>;
}

export type AdsGateRejectionReason =
  | 'locked'
  | 'notAdventure'
  | 'firstLevelOfSession'
  | 'tooSoon'
  | 'afterRewarded'
  | 'dailyCap'
  | 'notEnoughLevels'
  | 'otherPromptShown'
  | 'notAvailable';

export type AdsGateDecision =
  { readonly ok: true } | { readonly ok: false; readonly reason: AdsGateRejectionReason };

export interface InterstitialContext {
  readonly isAvailable: boolean;
  readonly isUnlocked: boolean;
  readonly isAdventure: boolean;
  readonly isFirstLevelOfSession: boolean;
  readonly otherPromptShown: boolean;
}

export type InterstitialGameMode =
  'adventure' | 'arena' | 'friendly' | 'salon' | 'daily' | 'season' | 'league' | 'shop';

export interface MaybeShowInterstitialInput {
  readonly mode?: InterstitialGameMode;
  readonly isAdventure?: boolean;
  readonly levelId?: string;
  readonly isFirstLevelOfSession?: boolean;
  readonly otherPromptShown?: boolean;
}

export type AdsE2eRewardedOutcome = 'rewarded' | 'closed_early' | 'failed';
export type AdsE2eInterstitialOutcome = 'shown' | 'failed';

export interface AdsE2eCallEntry {
  readonly method: string;
  readonly placement?: string;
}

export interface AdsE2eConfig {
  readonly nowMs?: number;
  readonly consentStatus?: ConsentStatus;
  readonly canRequestAds?: boolean;
  readonly privacyOptionsRequired?: boolean;
  readonly formShown?: boolean;
  readonly consentDelayMs?: number;
  readonly loadRewardedSuccess?: boolean;
  readonly rewardedOutcome?: AdsE2eRewardedOutcome;
  readonly rewardedDelayMs?: number;
  readonly loadInterstitialSuccess?: boolean;
  readonly interstitialOutcome?: AdsE2eInterstitialOutcome;
  readonly interstitialDelayMs?: number;
  readonly paidValueMicros?: number;
  readonly paidCurrency?: string;
  calls?: AdsE2eCallEntry[];
}
