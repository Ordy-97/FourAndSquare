import { useCallback, useEffect, useRef } from 'react';
import type { PluginListenerHandle } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { useNavigate } from 'react-router';
import { exchangeOAuthCode } from '../../modules/account/index.js';
import { redeemSaveTransferCode, useSaveTransferStore } from '../../modules/save-transfer/index.js';
import { isNativePlatform } from '../../shared/platform/index.js';
import { applyIncomingAppUrl } from './deepLinkParser.js';

async function restoreFromDeepLink(code: string): Promise<void> {
  const store = useSaveTransferStore.getState();
  store.setIsRestoringUrl(true);
  try {
    await redeemSaveTransferCode(code, 'url');
  } catch {
    store.setToastMessage({ severity: 'warning', textKey: 'saveTransfer.toast.urlFailed' });
  } finally {
    store.setIsRestoringUrl(false);
  }
}

function subscribeDeepLinks(onUrl: (rawUrl: string) => void): () => void {
  let active = true;
  let handle: PluginListenerHandle | null = null;

  void App.getLaunchUrl()
    .then((launch) => {
      if (active && launch?.url) onUrl(launch.url);
    })
    .catch(() => undefined);

  void App.addListener('appUrlOpen', (event) => {
    if (active && event.url) onUrl(event.url);
  })
    .then((h) => {
      if (!active) void h.remove().catch(() => undefined);
      else handle = h;
    })
    .catch(() => undefined);

  return () => {
    active = false;
    if (handle) void handle.remove().catch(() => undefined);
  };
}

export function useNativeDeepLinks(): void {
  const navigate = useNavigate();
  const lastHandledRef = useRef<string | null>(null);

  const handleUrl = useCallback(
    (rawUrl: string) => {
      if (!rawUrl || lastHandledRef.current === rawUrl) return;
      lastHandledRef.current = rawUrl;
      const parsed = applyIncomingAppUrl(rawUrl);
      if (!parsed) return;
      if (parsed.restoreCode) void restoreFromDeepLink(parsed.restoreCode);
      if (parsed.authCode) {
        void Browser.close().catch(() => undefined);
        void exchangeOAuthCode(parsed.authCode).finally(() => {
          void navigate('/auth/callback', { replace: true });
        });
        return;
      }
      if (parsed.targetRoute) void navigate(parsed.targetRoute, { replace: true });
    },
    [navigate],
  );

  useEffect(() => {
    if (!isNativePlatform()) return;
    return subscribeDeepLinks(handleUrl);
  }, [handleUrl]);
}
