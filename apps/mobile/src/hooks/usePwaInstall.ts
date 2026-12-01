import { useState, useEffect, useCallback } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms?: readonly string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export const PWA_DISMISSED_KEY = 'pwa_install_dismissed';

export type PwaPlatform = 'ios' | 'android' | 'desktop';

export interface UsePwaInstallReturn {
  readonly isInstallable: boolean;
  readonly canPromptNative: boolean;
  readonly platform: PwaPlatform;
  readonly triggerInstall: () => Promise<void>;
  readonly dismissInstall: () => void;
}

export function checkIsStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const isDisplayStandalone = window.matchMedia('(display-mode: standalone)').matches;
  const isNavigatorStandalone =
    'standalone' in window.navigator &&
    Boolean((window.navigator as unknown as { standalone?: boolean }).standalone);
  return isDisplayStandalone || isNavigatorStandalone;
}

export function detectPwaPlatform(): PwaPlatform {
  if (typeof window === 'undefined') return 'desktop';
  const ua = window.navigator.userAgent.toLowerCase();
  const isIos =
    /iphone|ipad|ipod/.test(ua) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
  if (isIos) return 'ios';
  if (/android/.test(ua)) return 'android';
  return 'desktop';
}

function getIsDismissed(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(PWA_DISMISSED_KEY) === '1';
  } catch {
    return true;
  }
}

function setDismissedFlag(): void {
  try {
    window.localStorage.setItem(PWA_DISMISSED_KEY, '1');
  } catch {
    // Ignore storage write failure in private browsing
  }
}

let globalDeferredPrompt: BeforeInstallPromptEvent | null = null;

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    globalDeferredPrompt = e as BeforeInstallPromptEvent;
  });
}

export function resetGlobalPromptForTests(): void {
  globalDeferredPrompt = null;
}

function useDeferredPrompt() {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(() => globalDeferredPrompt);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      globalDeferredPrompt = promptEvent;
      setPrompt(promptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  return [prompt, setPrompt] as const;
}

export interface UsePwaInstallOptions {
  readonly onInstallAccepted?: () => void | Promise<void>;
}

export function usePwaInstall(options?: UsePwaInstallOptions): UsePwaInstallReturn {
  const [deferredPrompt, setDeferredPrompt] = useDeferredPrompt();
  const [dismissed, setDismissed] = useState<boolean>(getIsDismissed);

  const triggerInstall = useCallback(async () => {
    const prompt = deferredPrompt ?? globalDeferredPrompt;
    if (prompt) {
      try {
        await prompt.prompt();
        const choice = await prompt.userChoice;
        if (choice.outcome === 'accepted') {
          await options?.onInstallAccepted?.();
        }
      } finally {
        globalDeferredPrompt = null;
        setDeferredPrompt(null);
      }
    }
    setDismissedFlag();
    setDismissed(true);
  }, [deferredPrompt, setDeferredPrompt, options]);

  const dismissInstall = useCallback(() => {
    setDismissedFlag();
    setDismissed(true);
  }, []);

  const isStandalone = checkIsStandalone();

  return {
    isInstallable: !isStandalone && !dismissed,
    canPromptNative: (deferredPrompt ?? globalDeferredPrompt) !== null,
    platform: detectPwaPlatform(),
    triggerInstall,
    dismissInstall,
  };
}
