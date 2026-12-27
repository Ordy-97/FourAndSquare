import { describe, expect, it, vi } from 'vitest';
import type { AdsE2eConfig, PaidAdEvent } from '../model/index.js';
import { createFakeAdsAdapter } from './fakeAdsAdapter.js';

describe('fakeAdsAdapter', () => {
  it('records calls, returns configured outcomes, and emits paid events', async () => {
    const cfg: AdsE2eConfig = {
      consentStatus: 'obtained',
      canRequestAds: true,
      privacyOptionsRequired: true,
      formShown: true,
      rewardedOutcome: 'rewarded',
      interstitialOutcome: 'shown',
      paidValueMicros: 1500,
      paidCurrency: 'EUR',
      calls: [],
    };
    const adapter = createFakeAdsAdapter(() => cfg);
    const paid: PaidAdEvent[] = [];
    const unsubscribe = adapter.onPaidEvent((e) => paid.push(e));

    expect(adapter.isAvailable()).toBe(true);
    expect(await adapter.prepareConsent()).toEqual({
      status: 'obtained',
      canRequestAds: true,
      privacyOptionsRequired: true,
      formShown: true,
    });
    expect(await adapter.loadRewarded()).toBe(true);
    expect(await adapter.showRewarded('rewarded_lives')).toEqual({ rewarded: true });
    expect(await adapter.loadInterstitial()).toBe(true);
    expect(await adapter.showInterstitial()).toEqual({ shown: true });
    await adapter.showPrivacyOptions();

    expect(cfg.calls).toEqual([
      { method: 'prepareConsent' },
      { method: 'loadRewarded' },
      { method: 'showRewarded', placement: 'rewarded_lives' },
      { method: 'loadInterstitial' },
      { method: 'showInterstitial' },
      { method: 'showPrivacyOptions' },
    ]);
    expect(paid).toEqual([
      { format: 'rewarded', placement: 'rewarded_lives', valueMicros: 1500, currency: 'EUR' },
      {
        format: 'interstitial',
        placement: 'adventure_interstitial',
        valueMicros: 1500,
        currency: 'EUR',
      },
    ]);

    unsubscribe();
    await adapter.showInterstitial();
    expect(paid).toHaveLength(2);
  });

  it('handles closed_early, failed loads, consent denial, and delays', async () => {
    vi.useFakeTimers();
    const cfg: AdsE2eConfig = {
      canRequestAds: false,
      rewardedOutcome: 'closed_early',
      interstitialOutcome: 'failed',
      rewardedDelayMs: 50,
    };
    const adapter = createFakeAdsAdapter(() => cfg);
    expect(await adapter.loadRewarded()).toBe(false);
    expect(await adapter.loadInterstitial()).toBe(false);

    const rewardedPromise = adapter.showRewarded('rewarded_double_coins');
    await vi.advanceTimersByTimeAsync(50);
    expect(await rewardedPromise).toEqual({ rewarded: false });
    expect(await adapter.showInterstitial()).toEqual({ shown: false });
    vi.useRealTimers();
  });
});
