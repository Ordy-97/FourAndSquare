import { useCallback, useEffect, useState } from 'react';
import { type PushErrorReason, type PushGameSnapshot } from '../model/index.js';
import {
  detectPushCapabilities,
  ensurePushServiceWorker,
  loadPushPromptState,
  PUSH_PREFS_EVENT,
  removePushSubscription,
  savePushPromptState,
  subscribeAndSyncPush,
  syncPushGameState,
} from '../services/index.js';
import { useGamePushSnapshot } from './useGamePushSnapshot.js';

export interface UsePushNotificationsResult {
  readonly isSupported: boolean;
  readonly isSubscribed: boolean;
  readonly isStandalone: boolean;
  readonly needsIosInstall: boolean;
  readonly permission: NotificationPermission | 'default';
  readonly preferredHour: number;
  readonly loading: boolean;
  readonly errorReason: PushErrorReason | null;
  readonly errorDetail?: string | null;
  readonly requestPermission: () => Promise<boolean>;
  readonly unsubscribe: () => Promise<boolean>;
  readonly updatePreferredHour: (hour: number) => Promise<void>;
}

type PushErrorState = { readonly reason: PushErrorReason | null; readonly detail: string | null };
const EMPTY_ERROR: PushErrorState = { reason: null, detail: null };

function useSubscribedState(isSupported: boolean) {
  const [isSubscribed, setIsSubscribed] = useState(false);
  useEffect(() => {
    if (!isSupported) return;
    let active = true;
    void ensurePushServiceWorker()
      .then((reg) => reg?.pushManager.getSubscription() ?? null)
      .then((sub) => {
        if (active) setIsSubscribed(Boolean(sub));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [isSupported]);
  return [isSubscribed, setIsSubscribed] as const;
}

interface PushActionParams {
  readonly isSupported: boolean;
  readonly isSubscribed: boolean;
  readonly snapshot: PushGameSnapshot;
  readonly preferredHour: number;
  readonly setIsSubscribed: (v: boolean) => void;
  readonly setPreferredHour: (h: number) => void;
  readonly setPermission: (perm: NotificationPermission | 'default') => void;
  readonly setLoading: (v: boolean) => void;
  readonly setErrorState: (err: PushErrorState) => void;
}

async function performSubscribe(p: PushActionParams): Promise<boolean> {
  p.setLoading(true);
  p.setErrorState(EMPTY_ERROR);
  try {
    const res = await subscribeAndSyncPush(p.snapshot, p.preferredHour);
    p.setPermission(detectPushCapabilities().permission);
    if (!res.ok) {
      p.setErrorState({
        reason: res.errorReason ?? 'subscribe_failed',
        detail: res.errorDetail ?? null,
      });
      return false;
    }
    savePushPromptState({
      ...loadPushPromptState(),
      accepted: true,
      preferredHour: p.preferredHour,
    });
    p.setIsSubscribed(true);
    return true;
  } finally {
    p.setLoading(false);
  }
}

async function performUnsubscribe(p: PushActionParams): Promise<boolean> {
  if (!p.isSupported) return false;
  p.setLoading(true);
  try {
    await removePushSubscription();
    savePushPromptState({ ...loadPushPromptState(), accepted: false });
    p.setIsSubscribed(false);
    return true;
  } catch {
    return false;
  } finally {
    p.setLoading(false);
  }
}

function usePushActionHandlers(p: PushActionParams) {
  const requestPermission = useCallback(() => performSubscribe(p), [p]);
  const unsubscribe = useCallback(() => performUnsubscribe(p), [p]);
  const updatePreferredHour = useCallback(
    async (hour: number): Promise<void> => {
      p.setPreferredHour(hour);
      savePushPromptState({ ...loadPushPromptState(), preferredHour: hour });
      if (p.isSubscribed) await syncPushGameState(p.snapshot, hour).catch(() => undefined);
    },
    [p],
  );
  return { requestPermission, unsubscribe, updatePreferredHour };
}

function usePreferredHourState() {
  const [preferredHour, setPreferredHour] = useState(() => loadPushPromptState().preferredHour);
  useEffect(() => {
    const sync = () => setPreferredHour(loadPushPromptState().preferredHour);
    window.addEventListener(PUSH_PREFS_EVENT, sync);
    return () => window.removeEventListener(PUSH_PREFS_EVENT, sync);
  }, []);
  return [preferredHour, setPreferredHour] as const;
}

export function usePushNotifications(): UsePushNotificationsResult {
  const caps = detectPushCapabilities();
  const snapshot = useGamePushSnapshot();
  const [isSubscribed, setIsSubscribed] = useSubscribedState(caps.isSupported);
  const [preferredHour, setPreferredHour] = usePreferredHourState();
  const [permission, setPermission] = useState(caps.permission);
  const [loading, setLoading] = useState(false);
  const [errorState, setErrorState] = useState<PushErrorState>(EMPTY_ERROR);
  const actions = usePushActionHandlers({
    isSupported: caps.isSupported,
    isSubscribed,
    snapshot,
    preferredHour,
    setIsSubscribed,
    setPreferredHour,
    setPermission,
    setLoading,
    setErrorState,
  });

  return {
    isSupported: caps.isSupported,
    isSubscribed,
    isStandalone: caps.isStandalone,
    needsIosInstall: caps.needsIosInstall,
    permission,
    preferredHour,
    loading,
    errorReason: errorState.reason,
    errorDetail: errorState.detail,
    ...actions,
  };
}
