import type { PushErrorReason } from '../model/index.js';
import { hasMatchingApplicationServerKey, urlBase64ToUint8Array } from './pushSwClient.js';

const MAX_ERROR_DETAIL_LENGTH = 120;

export function formatPushErrorDetail(err: unknown): string {
  if (err instanceof Error) {
    const combined = err.message ? `${err.name}: ${err.message}` : err.name;
    return combined.slice(0, MAX_ERROR_DETAIL_LENGTH);
  }
  return String(err).slice(0, MAX_ERROR_DETAIL_LENGTH);
}

export function classifySubscribeError(err: unknown): {
  readonly errorReason: PushErrorReason;
  readonly errorDetail: string;
} {
  const errorDetail = formatPushErrorDetail(err);
  if (err instanceof Error && err.name === 'NotAllowedError') {
    return { errorReason: 'permission_denied', errorDetail };
  }
  return { errorReason: 'subscribe_failed', errorDetail };
}

async function safeUnsubscribeExisting(reg: ServiceWorkerRegistration): Promise<void> {
  try {
    const existing = await reg.pushManager.getSubscription();
    if (existing && typeof existing.unsubscribe === 'function') {
      await existing.unsubscribe();
    }
  } catch {
    // Ignore cleanup errors before retrying subscription
  }
}

export async function subscribeWithKeyRecovery(
  reg: ServiceWorkerRegistration,
  vapidKey: string,
): Promise<PushSubscription | null> {
  if (!reg.pushManager) return null;
  const keyBytes = urlBase64ToUint8Array(vapidKey);
  const existing = await reg.pushManager.getSubscription();
  if (existing) {
    if (hasMatchingApplicationServerKey(existing, keyBytes)) return existing;
    await safeUnsubscribeExisting(reg);
  }
  const options: PushSubscriptionOptionsInit = {
    userVisibleOnly: true,
    applicationServerKey: keyBytes as unknown as BufferSource,
  };
  try {
    return await reg.pushManager.subscribe(options);
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'InvalidStateError') {
      await safeUnsubscribeExisting(reg);
      return await reg.pushManager.subscribe(options);
    }
    throw err;
  }
}
