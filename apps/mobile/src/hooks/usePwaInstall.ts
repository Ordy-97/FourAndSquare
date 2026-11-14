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

export interface UsePwaInstallReturn {
  readonly isInstallable: boolean;
  readonly triggerInstall: () => Promise<void>;
  readonly dismissInstall: () => void;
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

export function usePwaInstall(): UsePwaInstallReturn {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState<boolean>(getIsDismissed);

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const triggerInstall = useCallback(async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
    } finally {
      setDismissedFlag();
      setDismissed(true);
      setDeferredPrompt(null);
    }
  }, [deferredPrompt]);

  const dismissInstall = useCallback(() => {
    setDismissedFlag();
    setDismissed(true);
  }, []);

  const isInstallable = deferredPrompt !== null && !dismissed;

  return {
    isInstallable,
    triggerInstall,
    dismissInstall,
  };
}
