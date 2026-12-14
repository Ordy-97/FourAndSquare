// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { Capacitor } from '@capacitor/core';
import {
  usePwaInstall,
  PWA_DISMISSED_KEY,
  resetGlobalPromptForTests,
  type BeforeInstallPromptEvent,
} from './usePwaInstall.js';

describe('usePwaInstall hook', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetGlobalPromptForTests();
  });

  afterEach(() => {
    window.localStorage.clear();
    resetGlobalPromptForTests();
    vi.restoreAllMocks();
  });

  function createMockEvent(): BeforeInstallPromptEvent {
    const promptMock = vi.fn().mockResolvedValue(undefined);
    const userChoiceMock = Promise.resolve({ outcome: 'accepted' as const, platform: 'web' });
    const event = new Event('beforeinstallprompt', {
      cancelable: true,
    }) as BeforeInstallPromptEvent;
    Object.assign(event, {
      prompt: promptMock,
      userChoice: userChoiceMock,
    });
    return event;
  }

  it('initializes with isInstallable = true in browser when not dismissed', () => {
    const { result } = renderHook(() => usePwaInstall());
    expect(result.current.isInstallable).toBe(true);
    expect(result.current.canPromptNative).toBe(false);
  });

  it('sets canPromptNative to true when beforeinstallprompt event is dispatched', () => {
    const { result } = renderHook(() => usePwaInstall());
    const event = createMockEvent();

    act(() => {
      window.dispatchEvent(event);
    });

    expect(result.current.isInstallable).toBe(true);
    expect(result.current.canPromptNative).toBe(true);
    expect(event.defaultPrevented).toBe(true);
  });

  it('triggers install prompt, awaits choice and sets dismissed flag in localStorage', async () => {
    const { result } = renderHook(() => usePwaInstall());
    const event = createMockEvent();

    act(() => {
      window.dispatchEvent(event);
    });

    expect(result.current.isInstallable).toBe(true);

    await act(async () => {
      await result.current.triggerInstall();
    });

    expect(event.prompt).toHaveBeenCalled();
    expect(window.localStorage.getItem(PWA_DISMISSED_KEY)).toBe('1');
    expect(result.current.isInstallable).toBe(false);
  });

  it('dismisses install without prompt and marks localStorage flag', () => {
    const { result } = renderHook(() => usePwaInstall());
    const event = createMockEvent();

    act(() => {
      window.dispatchEvent(event);
    });

    expect(result.current.isInstallable).toBe(true);

    act(() => {
      result.current.dismissInstall();
    });

    expect(window.localStorage.getItem(PWA_DISMISSED_KEY)).toBe('1');
    expect(result.current.isInstallable).toBe(false);
  });

  it('remains not installable if localStorage already contains dismissed flag', () => {
    window.localStorage.setItem(PWA_DISMISSED_KEY, '1');
    const { result } = renderHook(() => usePwaInstall());
    const event = createMockEvent();

    act(() => {
      window.dispatchEvent(event);
    });

    expect(result.current.isInstallable).toBe(false);
  });

  it('is never installable in standalone display-mode even without pwa_install_dismissed', () => {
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

    const { result } = renderHook(() => usePwaInstall());
    expect(result.current.isInstallable).toBe(false);
    expect(window.localStorage.getItem(PWA_DISMISSED_KEY)).toBeNull();
  });

  it('is never installable in Capacitor native platform even when beforeinstallprompt fired', async () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
    const event = createMockEvent();
    const { result } = renderHook(() => usePwaInstall());

    act(() => {
      window.dispatchEvent(event);
    });

    expect(result.current.isInstallable).toBe(false);
    expect(result.current.canPromptNative).toBe(false);

    await act(async () => {
      await result.current.triggerInstall();
    });
    expect(event.prompt).not.toHaveBeenCalled();
  });
});
