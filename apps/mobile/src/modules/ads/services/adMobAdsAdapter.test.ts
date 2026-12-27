import { describe, expect, it, vi } from 'vitest';
import type { AdMobPlugin, MaxAdContentRating } from '@capacitor-community/admob';
import type { PaidAdEvent } from '../model/index.js';
import { createAdMobAdsAdapter, type AdMobModuleShape } from './adMobAdsAdapter.js';

function createMockModule() {
  const listeners = new Map<string, ((data: unknown) => void)[]>();
  const emit = (event: string, data?: unknown) => {
    for (const cb of listeners.get(event) ?? []) cb(data);
  };
  const admob = {
    initialize: vi.fn().mockResolvedValue(undefined),
    requestConsentInfo: vi.fn().mockResolvedValue({
      status: 'REQUIRED',
      isConsentFormAvailable: true,
      canRequestAds: false,
      privacyOptionsRequirementStatus: 'REQUIRED',
    }),
    showConsentForm: vi.fn().mockResolvedValue({
      status: 'OBTAINED',
      isConsentFormAvailable: true,
      canRequestAds: true,
      privacyOptionsRequirementStatus: 'REQUIRED',
    }),
    showPrivacyOptionsForm: vi.fn().mockResolvedValue(undefined),
    prepareRewardVideoAd: vi.fn().mockResolvedValue({ adUnitId: 'r-id' }),
    showRewardVideoAd: vi.fn().mockImplementation(async () => {
      emit('onRewardedVideoAdImpression', { valueMicros: 2500, currencyCode: 'EUR' });
      emit('onRewardedVideoAdReward');
      return { type: 'coins', amount: 1 };
    }),
    prepareInterstitial: vi.fn().mockResolvedValue({ adUnitId: 'i-id' }),
    showInterstitial: vi.fn().mockImplementation(async () => {
      emit('interstitialAdImpression', { valueMicros: 5000, currencyCode: 'EUR' });
    }),
    addListener: vi.fn().mockImplementation(async (event: string, cb: (data: unknown) => void) => {
      const list = listeners.get(event) ?? [];
      list.push(cb);
      listeners.set(event, list);
      return {
        remove: async () => {
          listeners.set(
            event,
            (listeners.get(event) ?? []).filter((entry) => entry !== cb),
          );
        },
      };
    }),
  } as unknown as AdMobPlugin;

  const mod: AdMobModuleShape = {
    AdMob: admob,
    MaxAdContentRating: {
      General: 'General',
      ParentalGuidance: 'ParentalGuidance',
      Teen: 'Teen',
      MatureAudience: 'MatureAudience',
    } as typeof MaxAdContentRating,
    RewardAdPluginEvents: {
      Rewarded: 'onRewardedVideoAdReward',
      Dismissed: 'onRewardedVideoAdDismissed',
      FailedToShow: 'onRewardedVideoAdFailedToShow',
      AdImpression: 'onRewardedVideoAdImpression',
    },
    InterstitialAdPluginEvents: {
      AdImpression: 'interstitialAdImpression',
    },
  };
  return { mod, admob };
}

describe('adMobAdsAdapter', () => {
  it('initializes Teen rating, runs UMP flow, gates loads, and forwards paid events', async () => {
    const { mod, admob } = createMockModule();
    const adapter = createAdMobAdsAdapter({
      loadModule: async () => mod,
      adUnitIds: { rewarded: 'r-test', interstitial: 'i-test' },
      testingDevices: ['DEV_1'],
      isDev: true,
    });
    const paid: PaidAdEvent[] = [];
    adapter.onPaidEvent((e) => paid.push(e));

    expect(await adapter.loadRewarded()).toBe(false);
    expect(await adapter.loadInterstitial()).toBe(false);

    const consent = await adapter.prepareConsent();
    expect(consent).toEqual({
      status: 'obtained',
      canRequestAds: true,
      privacyOptionsRequired: true,
      formShown: true,
    });
    expect(admob.initialize).toHaveBeenCalledWith({
      maxAdContentRating: 'Teen',
      testingDevices: ['DEV_1'],
      initializeForTesting: true,
    });
    expect(await adapter.loadRewarded()).toBe(true);
    expect(await adapter.showRewarded('rewarded_lives')).toEqual({ rewarded: true });
    expect(await adapter.loadInterstitial()).toBe(true);
    expect(await adapter.showInterstitial()).toEqual({ shown: true });
    await adapter.showPrivacyOptions();
    expect(admob.showPrivacyOptionsForm).toHaveBeenCalledTimes(1);
    expect(paid).toEqual([
      { format: 'rewarded', placement: 'rewarded_lives', valueMicros: 2500, currency: 'EUR' },
      {
        format: 'interstitial',
        placement: 'adventure_interstitial',
        valueMicros: 5000,
        currency: 'EUR',
      },
    ]);
  });

  it('returns rewarded=false on early dismiss and times out slow interstitial loads', async () => {
    vi.useFakeTimers();
    const { mod, admob } = createMockModule();
    (admob.showRewardVideoAd as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      type: 'x',
      amount: 0,
    });
    (admob.prepareInterstitial as ReturnType<typeof vi.fn>).mockReturnValueOnce(
      new Promise(() => undefined),
    );
    const adapter = createAdMobAdsAdapter({
      loadModule: async () => mod,
      adUnitIds: { rewarded: 'r-test', interstitial: 'i-test' },
      loadTimeoutMs: 50,
    });
    await adapter.prepareConsent();
    expect(await adapter.showRewarded('rewarded_lives')).toEqual({ rewarded: false });

    const loadPromise = adapter.loadInterstitial();
    await vi.advanceTimersByTimeAsync(50);
    expect(await loadPromise).toBe(false);
    vi.useRealTimers();
  });
});
