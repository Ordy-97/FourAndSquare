import { useCallback, useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type PwaPlatform = 'ios' | 'android' | 'desktop';

const BANNER_SESSION_KEY = 'fas_pwa_banner_dismissed';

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

let globalDeferredPrompt: BeforeInstallPromptEvent | null = null;
const guideSubscribers = new Set<(open: boolean) => void>();
let globalGuideOpen = false;

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    globalDeferredPrompt = e as BeforeInstallPromptEvent;
  });
}

export interface UsePwaInstallOptions {
  readonly onInstallAccepted?: () => void | Promise<void>;
}

function setGlobalGuideOpen(open: boolean) {
  globalGuideOpen = open;
  guideSubscribers.forEach((subscriber) => subscriber(open));
}

function useGuideState() {
  const [isGuideOpen, setIsGuideOpen] = useState(globalGuideOpen);

  useEffect(() => {
    guideSubscribers.add(setIsGuideOpen);
    return () => {
      guideSubscribers.delete(setIsGuideOpen);
    };
  }, []);

  const openGuide = useCallback(() => setGlobalGuideOpen(true), []);
  const closeGuide = useCallback(() => setGlobalGuideOpen(false), []);

  return { isGuideOpen, openGuide, closeGuide };
}

function useBannerDismissal() {
  const [isBannerDismissed, setIsBannerDismissed] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(BANNER_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });

  const dismissBanner = useCallback(() => {
    setIsBannerDismissed(true);
    try {
      window.sessionStorage.setItem(BANNER_SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  return { isBannerDismissed, dismissBanner };
}

function useBeforeInstallPromptListener(onInstalled: () => void) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    globalDeferredPrompt,
  );

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      globalDeferredPrompt = promptEvent;
      setDeferredPrompt(promptEvent);
    };

    const handleAppInstalled = () => {
      globalDeferredPrompt = null;
      setDeferredPrompt(null);
      onInstalled();
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [onInstalled]);

  return { deferredPrompt, setDeferredPrompt };
}

export function usePwaInstall(options?: UsePwaInstallOptions) {
  const [isStandalone, setIsStandalone] = useState<boolean>(checkIsStandalone);
  const { isGuideOpen, openGuide, closeGuide } = useGuideState();
  const { isBannerDismissed, dismissBanner } = useBannerDismissal();

  const handleInstalled = useCallback(() => {
    setIsStandalone(true);
    closeGuide();
  }, [closeGuide]);

  const { deferredPrompt, setDeferredPrompt } = useBeforeInstallPromptListener(handleInstalled);

  const promptInstall = useCallback(async (): Promise<boolean> => {
    const prompt = deferredPrompt ?? globalDeferredPrompt;
    if (prompt) {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === 'accepted') {
        globalDeferredPrompt = null;
        setDeferredPrompt(null);
        await options?.onInstallAccepted?.();
        return true;
      }
      return false;
    }
    openGuide();
    return false;
  }, [deferredPrompt, openGuide, setDeferredPrompt, options]);

  return {
    isStandalone,
    canPromptNative: (deferredPrompt ?? globalDeferredPrompt) !== null,
    platform: detectPwaPlatform(),
    isGuideOpen,
    isBannerDismissed,
    openGuide,
    closeGuide,
    dismissBanner,
    promptInstall,
  };
}
