import { useCallback, useEffect, useState } from 'react';
import { isNativePlatform } from '../../../shared/platform/index.js';
import { type PushErrorReason } from '../model/index.js';
import {
  detectPushCapabilities,
  ensurePushServiceWorker,
  getStoredFcmToken,
  loadPushPromptState,
  PUSH_PREFS_EVENT,
  refreshFcmPermissionState,
  savePushPromptState,
  syncPushGameState,
} from '../services/index.js';
import {
  EMPTY_PUSH_ERROR,
  performSubscribe,
  performUnsubscribe,
  type PushActionParams,
  type PushErrorState,
} from './pushHookActions.js';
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

function useSubscribedState(
  isSupported: boolean,
  onPermissionSync: (perm: NotificationPermission | 'default') => void,
) {
  const [isSubscribed, setIsSubscribed] = useState(false);
  useEffect(() => {
    if (!isSupported) return;
    if (isNativePlatform()) {
      setIsSubscribed(Boolean(getStoredFcmToken()));
      void refreshFcmPermissionState().then(onPermissionSync);
      return;
    }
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
  }, [isSupported, onPermissionSync]);
  return [isSubscribed, setIsSubscribed] as const;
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
  const [permission, setPermission] = useState(caps.permission);
  const [isSubscribed, setIsSubscribed] = useSubscribedState(caps.isSupported, setPermission);
  const [preferredHour, setPreferredHour] = usePreferredHourState();
  const [loading, setLoading] = useState(false);
  const [errorState, setErrorState] = useState<PushErrorState>(EMPTY_PUSH_ERROR);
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
