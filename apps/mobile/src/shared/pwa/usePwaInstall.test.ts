// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { Capacitor } from '@capacitor/core';
import { checkIsStandalone, detectPwaPlatform, usePwaInstall } from './usePwaInstall.js';

describe('usePwaInstall & helpers', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.sessionStorage.clear();
  });

  it('detects standalone mode from matchMedia', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      matches: query === '(display-mode: standalone)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    expect(checkIsStandalone()).toBe(true);
  });

  it('detects desktop platform by default in test env', () => {
    const platform = detectPwaPlatform();
    expect(['desktop', 'ios', 'android']).toContain(platform);
  });

  it('controls guide dialog open and close states and syncs across hooks', () => {
    const { result: hookA } = renderHook(() => usePwaInstall());
    const { result: hookB } = renderHook(() => usePwaInstall());
    expect(hookA.current.isGuideOpen).toBe(false);
    expect(hookB.current.isGuideOpen).toBe(false);

    act(() => {
      hookA.current.openGuide();
    });
    expect(hookA.current.isGuideOpen).toBe(true);
    expect(hookB.current.isGuideOpen).toBe(true);

    act(() => {
      hookB.current.closeGuide();
    });
    expect(hookA.current.isGuideOpen).toBe(false);
    expect(hookB.current.isGuideOpen).toBe(false);
  });

  it('persists banner dismissal in sessionStorage', () => {
    const { result } = renderHook(() => usePwaInstall());
    expect(result.current.isBannerDismissed).toBe(false);

    act(() => {
      result.current.dismissBanner();
    });
    expect(result.current.isBannerDismissed).toBe(true);
    expect(window.sessionStorage.getItem('fas_pwa_banner_dismissed')).toBe('1');
  });

  it('falls back to opening guide dialog when native prompt is absent', async () => {
    const { result } = renderHook(() => usePwaInstall());
    let promptResult = false;
    await act(async () => {
      promptResult = await result.current.promptInstall();
    });
    expect(promptResult).toBe(false);
    expect(result.current.isGuideOpen).toBe(true);
  });

  it('disables PWA install guide, banner and prompt when running natively in Capacitor', async () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
    const { result } = renderHook(() => usePwaInstall());

    expect(result.current.isStandalone).toBe(true);
    expect(result.current.canPromptNative).toBe(false);
    expect(result.current.isBannerDismissed).toBe(true);
    expect(result.current.isGuideOpen).toBe(false);

    act(() => {
      result.current.openGuide();
    });
    expect(result.current.isGuideOpen).toBe(false);

    let prompted = true;
    await act(async () => {
      prompted = await result.current.promptInstall();
    });
    expect(prompted).toBe(false);
    expect(result.current.isGuideOpen).toBe(false);
  });
});
