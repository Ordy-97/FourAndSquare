// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { analyticsService, optIn, optOut } from '../../../services/analyticsService.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import type { AnalyticsAdsPort } from '../model/index.js';
import {
  resetMetaEventsStoragePort,
  setMetaEventsStoragePort,
} from '../storage/metaEventsStorage.js';
import { resetAnalyticsAdsPort, setAnalyticsAdsPortForTest } from './metaAnalyticsAdapter.js';
import {
  handlePaidAdEvent,
  trackMetaLevelAchieved,
  trackMetaTutorialCompleted,
} from './metaEventsBridge.js';

function createMetaPortMock(): AnalyticsAdsPort {
  return {
    isAvailable: () => true,
    getTcfConsent: vi.fn().mockResolvedValue({ gdprApplies: 0, purposeConsents: '' }),
    enable: vi.fn().mockResolvedValue(true),
    disable: vi.fn().mockResolvedValue(undefined),
    logEvent: vi.fn().mockResolvedValue(undefined),
    logAdImpression: vi.fn().mockResolvedValue(undefined),
  };
}

describe('metaEventsBridge', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    optIn();
    setMetaEventsStoragePort(createMemoryStorage());
  });

  afterEach(() => {
    optIn();
    resetAnalyticsAdsPort();
    resetMetaEventsStoragePort();
  });

  it('sends fb_mobile_tutorial_completion only once', async () => {
    const port = createMetaPortMock();
    setAnalyticsAdsPortForTest(port);

    expect(await trackMetaTutorialCompleted()).toBe(true);
    expect(await trackMetaTutorialCompleted()).toBe(false);
    expect(port.logEvent).toHaveBeenCalledTimes(1);
    expect(port.logEvent).toHaveBeenCalledWith('fb_mobile_tutorial_completion');
  });

  it('sends fb_mobile_level_achieved only for levels 3, 5, 10 and once each', async () => {
    const port = createMetaPortMock();
    setAnalyticsAdsPortForTest(port);

    expect(await trackMetaLevelAchieved(1)).toBe(false);
    expect(await trackMetaLevelAchieved(4)).toBe(false);
    expect(await trackMetaLevelAchieved(3)).toBe(true);
    expect(await trackMetaLevelAchieved(3)).toBe(false);
    expect(await trackMetaLevelAchieved(5)).toBe(true);
    expect(await trackMetaLevelAchieved(10)).toBe(true);

    expect(port.logEvent).toHaveBeenCalledTimes(3);
    expect(port.logEvent).toHaveBeenNthCalledWith(1, 'fb_mobile_level_achieved', { fb_level: 3 });
    expect(port.logEvent).toHaveBeenNthCalledWith(2, 'fb_mobile_level_achieved', { fb_level: 5 });
    expect(port.logEvent).toHaveBeenNthCalledWith(3, 'fb_mobile_level_achieved', { fb_level: 10 });
  });

  it('forwards ad_paid and value-bearing AdImpression when revenue is known', async () => {
    const port = createMetaPortMock();
    setAnalyticsAdsPortForTest(port);
    const trackSpy = vi.spyOn(analyticsService, 'track');

    await handlePaidAdEvent({
      format: 'rewarded',
      placement: 'no_lives',
      valueMicros: 12500,
      currency: 'USD',
    });

    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'ad_paid',
      properties: {
        format: 'rewarded',
        placement: 'no_lives',
        valueMicros: 12500,
        currency: 'USD',
      },
    });
    expect(port.logAdImpression).toHaveBeenCalledWith({
      format: 'rewarded',
      valueMicros: 12500,
      currency: 'USD',
    });
  });

  it('sends AdImpression without invented value when revenue is absent, and respects opt-out', async () => {
    const port = createMetaPortMock();
    setAnalyticsAdsPortForTest(port);
    const trackSpy = vi.spyOn(analyticsService, 'track');

    await handlePaidAdEvent({
      format: 'interstitial',
      placement: 'adventure_interstitial',
      valueMicros: 0,
      currency: '',
    });
    expect(trackSpy).not.toHaveBeenCalled();
    expect(port.logAdImpression).toHaveBeenCalledWith({ format: 'interstitial' });

    optOut();
    await handlePaidAdEvent({
      format: 'rewarded',
      placement: 'no_lives',
      valueMicros: 50000,
      currency: 'USD',
    });
    expect(trackSpy).not.toHaveBeenCalled();
    expect(port.logAdImpression).toHaveBeenCalledTimes(1);
  });
});
