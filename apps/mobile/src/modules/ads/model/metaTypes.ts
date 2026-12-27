import type { AdFormat } from './types.js';

export interface TcfConsentSnapshot {
  readonly gdprApplies: number | null;
  readonly purposeConsents: string;
}

export type MetaConsentReason =
  | 'gdpr_not_applicable'
  | 'tcf_purposes_granted'
  | 'tcf_purposes_missing'
  | 'tcf_unknown'
  | 'opted_out';

export interface MetaConsentDecision {
  readonly allowed: boolean;
  readonly reason: MetaConsentReason;
}

export interface AdImpressionMetaInput {
  readonly format: AdFormat;
  readonly valueMicros?: number;
  readonly currency?: string;
}

export type MetaEventParams = Readonly<Record<string, string | number | boolean>>;

export interface AnalyticsAdsPort {
  isAvailable(): boolean;
  getTcfConsent(): Promise<TcfConsentSnapshot>;
  enable(): Promise<boolean>;
  disable(): Promise<void>;
  logEvent(name: string, params?: MetaEventParams): Promise<void>;
  logAdImpression(input: AdImpressionMetaInput): Promise<void>;
}

export interface MetaEventsHistory {
  readonly tutorialCompletedSent: boolean;
  readonly achievedLevelsSent: readonly number[];
}
