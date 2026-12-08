import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { recordSessionPrompt } from '../../../shared/lib/sessionPromptArbiter.js';
import { PUSH_PROMPT_MAX_DISMISSALS } from '../model/index.js';
import {
  detectPushCapabilities,
  loadPushPromptState,
  resetPushPromptState,
  savePushPromptState,
  shouldShowPushPrompt,
} from '../services/index.js';
import { readFirstLaunchDone, useGamePushSnapshot } from './useGamePushSnapshot.js';
import { usePushNotifications } from './usePushNotifications.js';

export const OPEN_PUSH_PROMPT_EVENT = 'fas:open-push-prompt';
const PROMPT_APPEAR_DELAY_MS = 1200;

export function dispatchOpenPushPromptEvent(): void {
  if (typeof window === 'undefined') return;
  resetPushPromptState();
  window.dispatchEvent(new CustomEvent(OPEN_PUSH_PROMPT_EVENT));
}

function isPlayRoute(pathname: string): boolean {
  return (
    pathname.startsWith('/adventure/play') ||
    pathname.startsWith('/arena/play') ||
    pathname.startsWith('/lounge/play') ||
    pathname.startsWith('/daily')
  );
}

function usePromptAutoOpen(
  push: ReturnType<typeof usePushNotifications>,
  completedLevelsCount: number,
  setOpen: (v: boolean) => void,
) {
  const { pathname } = useLocation();
  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener(OPEN_PUSH_PROMPT_EVENT, handler);
    return () => window.removeEventListener(OPEN_PUSH_PROMPT_EVENT, handler);
  }, [setOpen]);

  useEffect(() => {
    const eligible = shouldShowPushPrompt({
      isSupported: push.isSupported,
      isSubscribed: push.isSubscribed,
      permission: push.permission,
      needsIosInstall: push.needsIosInstall,
      firstLaunchDone: readFirstLaunchDone(),
      isPlayScreen: isPlayRoute(pathname),
      isStandalone: push.isStandalone,
      completedLevelsCount,
      promptState: loadPushPromptState(),
      nowMs: Date.now(),
    });
    if (!eligible) return;
    const timer = setTimeout(() => setOpen(true), PROMPT_APPEAR_DELAY_MS);
    return () => clearTimeout(timer);
  }, [completedLevelsCount, pathname, push, setOpen]);
}

export function usePushPromptController() {
  const snapshot = useGamePushSnapshot();
  const push = usePushNotifications();
  const [open, setOpen] = useState(false);

  usePromptAutoOpen(push, snapshot.completedLevelsCount, setOpen);

  useEffect(() => {
    if (open) recordSessionPrompt('push');
  }, [open]);

  const handleDismiss = useCallback(() => {
    setOpen(false);
    const prev = loadPushPromptState();
    const nextCount = prev.dismissCount + 1;
    savePushPromptState({
      ...prev,
      dismissCount: nextCount,
      dismissedPermanently: nextCount >= PUSH_PROMPT_MAX_DISMISSALS,
      lastPromptedAt: Date.now(),
    });
  }, []);

  const handleAccept = useCallback(async () => {
    const ok = await push.requestPermission();
    if (ok || detectPushCapabilities().permission === 'denied') setOpen(false);
  }, [push]);

  return {
    open,
    loading: push.loading,
    errorReason: push.errorReason,
    preferredHour: push.preferredHour,
    handleAccept,
    handleDismiss,
  };
}
