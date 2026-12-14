// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  PLAY_STORE_BANNER_COOLDOWN_MS,
  markPlayStoreBannerDismissed,
  shouldShowPlayStoreBanner,
} from './playStoreMigrationBannerPolicy.js';

describe('playStoreMigrationBannerPolicy', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows only on pwa_android and never on pwa_ios, web, or android_app', () => {
    expect(
      shouldShowPlayStoreBanner({
        env: { isNativePlatform: false, isStandalone: true, userAgent: 'Android' },
      }),
    ).toBe(true);
    expect(
      shouldShowPlayStoreBanner({
        env: { isNativePlatform: false, isStandalone: true, userAgent: 'iPhone' },
      }),
    ).toBe(false);
    expect(
      shouldShowPlayStoreBanner({
        env: { isNativePlatform: false, isStandalone: false, userAgent: 'Android' },
      }),
    ).toBe(false);
    expect(
      shouldShowPlayStoreBanner({
        env: { isNativePlatform: true, capacitorPlatform: 'android', isStandalone: false },
      }),
    ).toBe(false);
  });

  it('respects 7-day weekly cooldown after dismissal', () => {
    const now = 1_700_000_000_000;
    markPlayStoreBannerDismissed(now);
    const pwaAndroid = { isNativePlatform: false, isStandalone: true, userAgent: 'Android' };

    expect(shouldShowPlayStoreBanner({ nowMs: now + 1000, env: pwaAndroid })).toBe(false);
    expect(
      shouldShowPlayStoreBanner({
        nowMs: now + PLAY_STORE_BANNER_COOLDOWN_MS - 1,
        env: pwaAndroid,
      }),
    ).toBe(false);
    expect(
      shouldShowPlayStoreBanner({
        nowMs: now + PLAY_STORE_BANNER_COOLDOWN_MS,
        env: pwaAndroid,
      }),
    ).toBe(true);
  });
});
