import { describe, expect, it } from 'vitest';
import { detectOsPlatform, getPlatform, isNativePlatform } from './platform.js';

describe('platform detection', () => {
  it('returns android_app when running inside Capacitor native Android', () => {
    expect(isNativePlatform({ isNativePlatform: true })).toBe(true);
    expect(
      getPlatform({
        isNativePlatform: true,
        capacitorPlatform: 'android',
        isStandalone: false,
        userAgent: 'Mozilla/5.0 (Linux; Android 14)',
      }),
    ).toBe('android_app');
  });

  it('returns pwa_ios when standalone on iPhone or iPadOS', () => {
    expect(
      getPlatform({
        isNativePlatform: false,
        isStandalone: true,
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
      }),
    ).toBe('pwa_ios');

    expect(
      getPlatform({
        isNativePlatform: false,
        isStandalone: true,
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        navigatorPlatform: 'MacIntel',
        maxTouchPoints: 5,
      }),
    ).toBe('pwa_ios');
  });

  it('returns pwa_android when standalone on Android browser', () => {
    expect(
      getPlatform({
        isNativePlatform: false,
        isStandalone: true,
        userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8)',
      }),
    ).toBe('pwa_android');
  });

  it('returns web when not standalone and not native (including mobile browsers and desktop)', () => {
    expect(
      getPlatform({
        isNativePlatform: false,
        isStandalone: false,
        userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8)',
      }),
    ).toBe('web');

    expect(
      getPlatform({
        isNativePlatform: false,
        isStandalone: true,
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      }),
    ).toBe('web');
  });

  it('detectOsPlatform maps ios, android and desktop UAs', () => {
    expect(detectOsPlatform({ userAgent: 'iPhone' })).toBe('ios');
    expect(detectOsPlatform({ userAgent: 'Android' })).toBe('android');
    expect(detectOsPlatform({ userAgent: 'Windows NT 10.0' })).toBe('desktop');
  });
});
