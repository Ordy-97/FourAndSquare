import { useCallback, useEffect, useState } from 'react';
import { detectOsPlatform, isNativePlatform } from '../platform/index.js';
import { checkIsStandalone } from './displayMode.js';

export { checkIsStandalone };

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type PwaPlatform = 'ios' | 'android' | 'desktop';

const BANNER_SESSION_KEY = 'fas_pwa_banner_dismissed';

export function detectPwaPlatform(): PwaPlatform {
  return detectOsPlatform();
}

let globalDeferredPrompt: BeforeInstallPromptEvent | null = null;
const guideSubscribers = new Set<(open: boolean) => void>();
let globalGuideOpen = false;

if (typeof window !== 'undefined' && !isNativePlatform()) {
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

function useBeforeInstallPromptListener(native: boolean, onInstalled: () => void) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    native ? null : globalDeferredPrompt,
  );

  useEffect(() => {
    if (native) return;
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
  }, [native, onInstalled]);

  return { deferredPrompt, setDeferredPrompt };
}

async function triggerNativePrompt(
  prompt: BeforeInstallPromptEvent | null,
  clearPrompt: () => void,
  onAccepted?: () => void | Promise<void>,
  openGuide?: () => void,
): Promise<boolean> {
  if (!prompt) {
    openGuide?.();
    return false;
  }
  await prompt.prompt();
  const choice = await prompt.userChoice;
  if (choice.outcome !== 'accepted') return false;
  globalDeferredPrompt = null;
  clearPrompt();
  await onAccepted?.();
  return true;
}

export function usePwaInstall(options?: UsePwaInstallOptions) {
  const native = isNativePlatform();
  const [isStandalone, setIsStandalone] = useState<boolean>(() => native || checkIsStandalone());
  const { isGuideOpen, openGuide, closeGuide } = useGuideState();
  const { isBannerDismissed, dismissBanner } = useBannerDismissal();

  const handleInstalled = useCallback(() => {
    setIsStandalone(true);
    closeGuide();
  }, [closeGuide]);

  const { deferredPrompt, setDeferredPrompt } = useBeforeInstallPromptListener(
    native,
    handleInstalled,
  );

  const promptInstall = useCallback(async (): Promise<boolean> => {
    if (native) return false;
    return await triggerNativePrompt(
      deferredPrompt ?? globalDeferredPrompt,
      () => setDeferredPrompt(null),
      options?.onInstallAccepted,
      openGuide,
    );
  }, [native, deferredPrompt, openGuide, setDeferredPrompt, options]);

  return {
    isStandalone: native || isStandalone,
    canPromptNative: !native && (deferredPrompt ?? globalDeferredPrompt) !== null,
    platform: detectPwaPlatform(),
    isGuideOpen: !native && isGuideOpen,
    isBannerDismissed: native || isBannerDismissed,
    openGuide: native ? () => undefined : openGuide,
    closeGuide,
    dismissBanner,
    promptInstall,
  };
}
