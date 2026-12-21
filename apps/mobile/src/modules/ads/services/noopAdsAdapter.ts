import type { AdsPort, ConsentState, PaidAdEvent } from '../model/index.js';

const NOOP_CONSENT: ConsentState = Object.freeze({
  status: 'not_required',
  canRequestAds: false,
  privacyOptionsRequired: false,
  formShown: false,
});

export const noopAdsAdapter: AdsPort = {
  isAvailable(): boolean {
    return false;
  },
  async prepareConsent(): Promise<ConsentState> {
    return NOOP_CONSENT;
  },
  canRequestAds(): boolean {
    return false;
  },
  async showPrivacyOptions(): Promise<void> {
    return undefined;
  },
  async loadRewarded(): Promise<boolean> {
    return false;
  },
  async showRewarded(_placement: string): Promise<{ readonly rewarded: boolean }> {
    return { rewarded: false };
  },
  async loadInterstitial(): Promise<boolean> {
    return false;
  },
  async showInterstitial(): Promise<{ readonly shown: boolean }> {
    return { shown: false };
  },
  onPaidEvent(_cb: (e: PaidAdEvent) => void): () => void {
    return () => undefined;
  },
};
