import { useEffect } from 'react';
import { requestOverlaySlot } from '../../../shared/lib/overlaySlot.js';
import {
  hasPromptShownInSession,
  recordSessionPrompt,
} from '../../../shared/lib/sessionPromptArbiter.js';
import {
  hasStartupSplashShown,
  isStartupSplashBypassedInDev,
} from '../../../shared/startup/index.js';
import { syncMetaAnalyticsConsent } from '../services/metaEventsBridge.js';
import { resolveAdsPort } from '../services/resolveAdsPort.js';
import { useAdsStore } from '../store/adsStore.js';

let consentAttemptedThisLaunch = false;

export function resetAdsStartupConsentForTest(): void {
  consentAttemptedThisLaunch = false;
}

export function useAdsStartupConsent(): void {
  useEffect(() => {
    if (consentAttemptedThisLaunch) return;
    if (!hasStartupSplashShown() && !isStartupSplashBypassedInDev()) return;
    const port = resolveAdsPort();
    if (!port.isAvailable()) return;
    if (hasPromptShownInSession('adsConsent')) return;

    consentAttemptedThisLaunch = true;
    let active = true;
    const cancelSlot = requestOverlaySlot('adsConsent', (release) => {
      if (!active || hasPromptShownInSession('adsConsent')) {
        release();
        return;
      }
      void useAdsStore
        .getState()
        .prepareConsent()
        .then((consent) => {
          if (consent.formShown) recordSessionPrompt('adsConsent');
          return syncMetaAnalyticsConsent();
        })
        .catch(() => undefined)
        .finally(() => release());
    });

    return () => {
      active = false;
      cancelSlot();
    };
  }, []);
}
