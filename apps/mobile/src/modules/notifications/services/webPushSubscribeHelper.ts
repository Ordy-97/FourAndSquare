import type { PushGameSnapshot } from '../model/index.js';
import { classifySubscribeError, subscribeWithKeyRecovery } from './pushSubscribeRecovery.js';
import type { SubscribePushResult } from './pushSubscriptionService.js';
import { ensurePushServiceWorker, sanitizeVapidKey } from './pushSwClient.js';

export function getVapidPublicKey(): string | null {
  const raw = import.meta.env.VITE_VAPID_PUBLIC_KEY;
  if (!raw) return null;
  const cleaned = sanitizeVapidKey(raw);
  return cleaned || null;
}

export async function obtainWebPushSubscription(): Promise<PushSubscription | null> {
  const reg = await ensurePushServiceWorker();
  if (!reg?.pushManager) return null;
  const vapidKey = getVapidPublicKey();
  if (!vapidKey) return await reg.pushManager.getSubscription();
  return await subscribeWithKeyRecovery(reg, vapidKey);
}

export async function subscribeWebPushAndSave(
  snapshot: PushGameSnapshot,
  saveSub: (sub: PushSubscription, snap: PushGameSnapshot, hour?: number) => Promise<void>,
  preferredHour?: number,
): Promise<SubscribePushResult> {
  let sub: PushSubscription | null = null;
  try {
    sub = await obtainWebPushSubscription();
  } catch (err: unknown) {
    console.warn('[push] subscribe failed:', err);
    return { ok: false, ...classifySubscribeError(err) };
  }
  if (!sub) return { ok: false, errorReason: 'sw_unavailable' };
  try {
    await saveSub(sub, snapshot, preferredHour);
    return { ok: true };
  } catch (err: unknown) {
    console.warn('[push] saveSubscription failed:', err);
    return { ok: false, errorReason: 'save_failed' };
  }
}
