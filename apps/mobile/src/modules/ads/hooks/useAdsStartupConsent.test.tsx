import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { resetOverlaySlots, holdOverlaySlotIfFree } from '../../../shared/lib/overlaySlot.js';
import {
  hasPromptShownInSession,
  resetSessionPrompts,
} from '../../../shared/lib/sessionPromptArbiter.js';
import { markStartupSplashShown, resetStartupSplashShown } from '../../../shared/startup/index.js';
import type { AdsPort } from '../model/index.js';
import { resetAdsPort, setAdsPortForTest } from '../services/resolveAdsPort.js';
import { resetAdsStartupConsentForTest, useAdsStartupConsent } from './useAdsStartupConsent.js';

function createPortMock(formShown = true): AdsPort {
  return {
    isAvailable: () => true,
    prepareConsent: vi.fn().mockResolvedValue({
      status: 'obtained',
      canRequestAds: true,
      privacyOptionsRequired: true,
      formShown,
    }),
    canRequestAds: () => true,
    showPrivacyOptions: vi.fn().mockResolvedValue(undefined),
    loadRewarded: vi.fn().mockResolvedValue(true),
    showRewarded: vi.fn().mockResolvedValue({ rewarded: true }),
    loadInterstitial: vi.fn().mockResolvedValue(true),
    showInterstitial: vi.fn().mockResolvedValue({ shown: true }),
    onPaidEvent: () => () => undefined,
  };
}

describe('useAdsStartupConsent', () => {
  beforeEach(() => {
    resetStartupSplashShown();
    resetSessionPrompts();
    resetOverlaySlots();
    resetAdsStartupConsentForTest();
  });

  afterEach(() => {
    resetAdsPort();
    resetStartupSplashShown();
    resetSessionPrompts();
    resetOverlaySlots();
    resetAdsStartupConsentForTest();
  });

  it('does not run before startup splash completes', () => {
    const port = createPortMock();
    setAdsPortForTest(port);
    renderHook(() => useAdsStartupConsent());
    expect(port.prepareConsent).not.toHaveBeenCalled();
  });

  it('runs once per launch after splash and waits for free overlay slot', async () => {
    markStartupSplashShown();
    const port = createPortMock(true);
    setAdsPortForTest(port);

    const releaseOther = holdOverlaySlotIfFree('discovery');
    const first = renderHook(() => useAdsStartupConsent());
    expect(port.prepareConsent).not.toHaveBeenCalled();

    releaseOther();
    await waitFor(() => expect(port.prepareConsent).toHaveBeenCalledTimes(1));
    expect(hasPromptShownInSession()).toBe(true);
    expect(hasPromptShownInSession('adsConsent')).toBe(false);

    first.unmount();
    renderHook(() => useAdsStartupConsent());
    expect(port.prepareConsent).toHaveBeenCalledTimes(1);
  });
});
