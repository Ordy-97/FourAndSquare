import { type PushErrorReason, type PushGameSnapshot } from '../model/index.js';
import {
  detectPushCapabilities,
  loadPushPromptState,
  removePushSubscription,
  savePushPromptState,
  subscribeAndSyncPush,
} from '../services/index.js';

export type PushErrorState = {
  readonly reason: PushErrorReason | null;
  readonly detail: string | null;
};

export const EMPTY_PUSH_ERROR: PushErrorState = { reason: null, detail: null };

export interface PushActionParams {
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

export async function performSubscribe(p: PushActionParams): Promise<boolean> {
  p.setLoading(true);
  p.setErrorState(EMPTY_PUSH_ERROR);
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

export async function performUnsubscribe(p: PushActionParams): Promise<boolean> {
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
