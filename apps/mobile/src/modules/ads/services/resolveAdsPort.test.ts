import { afterEach, describe, expect, it } from 'vitest';
import { resetAdsPort, resolveAdsPort, selectAdsAdapterKind } from './resolveAdsPort.js';

describe('selectAdsAdapterKind', () => {
  afterEach(() => {
    resetAdsPort();
  });

  it('selects admob only on android_app with ads flag enabled (no dev E2E hook)', () => {
    expect(
      selectAdsAdapterKind({
        platform: 'android_app',
        adsFlagEnabled: true,
        isDev: false,
        hasE2eHook: false,
      }),
    ).toBe('admob');

    expect(
      selectAdsAdapterKind({
        platform: 'android_app',
        adsFlagEnabled: false,
        isDev: false,
        hasE2eHook: false,
      }),
    ).toBe('noop');

    for (const platform of ['web', 'pwa_ios', 'pwa_android'] as const) {
      expect(
        selectAdsAdapterKind({
          platform,
          adsFlagEnabled: true,
          isDev: false,
          hasE2eHook: false,
        }),
      ).toBe('noop');
    }
  });

  it('selects fake only in DEV when E2E hook is present', () => {
    expect(
      selectAdsAdapterKind({
        platform: 'web',
        adsFlagEnabled: false,
        isDev: true,
        hasE2eHook: true,
      }),
    ).toBe('fake');

    expect(
      selectAdsAdapterKind({
        platform: 'android_app',
        adsFlagEnabled: true,
        isDev: false,
        hasE2eHook: true,
      }),
    ).toBe('admob');
  });

  it('defaults to noop adapter in test runtime without E2E hook', () => {
    const port = resolveAdsPort();
    expect(port.isAvailable()).toBe(false);
    expect(port.canRequestAds()).toBe(false);
  });
});
