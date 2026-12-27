import type { AdsE2eConfig, AdsPort, ConsentState, PaidAdEvent } from '../model/index.js';

interface AdsE2eGlobal {
  readonly __FAS_ADS_E2E__?: AdsE2eConfig;
}

export function readAdsE2eConfig(): AdsE2eConfig | undefined {
  return (globalThis as AdsE2eGlobal).__FAS_ADS_E2E__;
}

function recordCall(cfg: AdsE2eConfig | undefined, method: string, placement?: string): void {
  if (!cfg) return;
  if (!Array.isArray(cfg.calls)) cfg.calls = [];
  cfg.calls.push(placement === undefined ? { method } : { method, placement });
}

function delay(ms: number | undefined): Promise<void> {
  if (!ms || ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function emitPaid(
  listeners: ReadonlySet<(e: PaidAdEvent) => void>,
  cfg: AdsE2eConfig | undefined,
  format: 'rewarded' | 'interstitial',
  placement: string,
): void {
  const event: PaidAdEvent = {
    format,
    placement,
    valueMicros: cfg?.paidValueMicros ?? 0,
    currency: cfg?.paidCurrency ?? 'USD',
  };
  for (const listener of listeners) listener(event);
}

function createFakeFormatOps(
  getConfig: () => AdsE2eConfig | undefined,
  listeners: ReadonlySet<(e: PaidAdEvent) => void>,
  isAllowed: () => boolean,
) {
  return {
    async loadRewarded(): Promise<boolean> {
      const cfg = getConfig();
      recordCall(cfg, 'loadRewarded');
      if (!isAllowed()) return false;
      await delay(cfg?.rewardedDelayMs);
      return cfg?.loadRewardedSuccess ?? true;
    },
    async showRewarded(placement: string): Promise<{ readonly rewarded: boolean }> {
      const cfg = getConfig();
      recordCall(cfg, 'showRewarded', placement);
      await delay(cfg?.rewardedDelayMs);
      if ((cfg?.rewardedOutcome ?? 'rewarded') !== 'rewarded') return { rewarded: false };
      emitPaid(listeners, cfg, 'rewarded', placement);
      return { rewarded: true };
    },
    async loadInterstitial(): Promise<boolean> {
      const cfg = getConfig();
      recordCall(cfg, 'loadInterstitial');
      if (!isAllowed()) return false;
      await delay(cfg?.interstitialDelayMs);
      return cfg?.loadInterstitialSuccess ?? true;
    },
    async showInterstitial(): Promise<{ readonly shown: boolean }> {
      const cfg = getConfig();
      recordCall(cfg, 'showInterstitial');
      await delay(cfg?.interstitialDelayMs);
      if ((cfg?.interstitialOutcome ?? 'shown') !== 'shown') return { shown: false };
      emitPaid(listeners, cfg, 'interstitial', 'adventure_interstitial');
      return { shown: true };
    },
  };
}

export function createFakeAdsAdapter(
  getConfig: () => AdsE2eConfig | undefined = readAdsE2eConfig,
): AdsPort {
  const listeners = new Set<(e: PaidAdEvent) => void>();
  let allowed = getConfig()?.canRequestAds ?? true;
  const isAllowed = () => getConfig()?.canRequestAds ?? allowed;

  return {
    isAvailable: () => true,
    canRequestAds: isAllowed,
    async prepareConsent(): Promise<ConsentState> {
      const cfg = getConfig();
      recordCall(cfg, 'prepareConsent');
      await delay(cfg?.consentDelayMs);
      allowed = cfg?.canRequestAds ?? true;
      return {
        status: cfg?.consentStatus ?? 'obtained',
        canRequestAds: allowed,
        privacyOptionsRequired: cfg?.privacyOptionsRequired ?? true,
        formShown: cfg?.formShown ?? false,
      };
    },
    async showPrivacyOptions(): Promise<void> {
      const cfg = getConfig();
      recordCall(cfg, 'showPrivacyOptions');
      await delay(cfg?.consentDelayMs);
    },
    ...createFakeFormatOps(getConfig, listeners, isAllowed),
    onPaidEvent(cb: (e: PaidAdEvent) => void): () => void {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
  };
}
