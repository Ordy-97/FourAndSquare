import { checkIsStandalone, detectPwaPlatform } from '../../../shared/pwa/index.js';

export interface PushCapabilities {
  readonly isSupported: boolean;
  readonly isStandalone: boolean;
  readonly needsIosInstall: boolean;
  readonly permission: NotificationPermission | 'default';
}

export function detectPushCapabilities(): PushCapabilities {
  if (typeof window === 'undefined') {
    return {
      isSupported: false,
      isStandalone: false,
      needsIosInstall: false,
      permission: 'default',
    };
  }
  const isStandalone = checkIsStandalone();
  const platform = detectPwaPlatform();
  const hasApis =
    'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const needsIosInstall = platform === 'ios' && !isStandalone;
  const permission = typeof Notification !== 'undefined' ? Notification.permission : 'default';
  return { isSupported: hasApis, isStandalone, needsIosInstall, permission };
}

function waitSwReadyWithTimeout(timeoutMs = 4000): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return Promise.resolve(null);
  }
  const readyPromise = navigator.serviceWorker.ready.catch(() => null);
  const timeoutPromise = new Promise<null>((resolve) => {
    setTimeout(() => resolve(null), timeoutMs);
  });
  return Promise.race([readyPromise, timeoutPromise]);
}

export async function ensurePushServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return null;
  const sw = navigator.serviceWorker;
  try {
    if (typeof sw.getRegistration === 'function') {
      const existing = await sw.getRegistration();
      if (existing) return existing;
    }
    const ready = await waitSwReadyWithTimeout(1200);
    if (ready) return ready;
    if (typeof sw.register === 'function') {
      await sw.register('./sw.js', { scope: './' });
      return await waitSwReadyWithTimeout(4000);
    }
  } catch {
    return await waitSwReadyWithTimeout(1500);
  }
  return null;
}

export function arrayBufferToBase64(buffer: ArrayBuffer | null): string {
  if (!buffer) return '';
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    const byte = bytes[i];
    if (byte !== undefined) binary += String.fromCharCode(byte);
  }
  return typeof window !== 'undefined' ? window.btoa(binary) : '';
}

export function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = typeof window !== 'undefined' ? window.atob(base64) : '';
  const output = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) output[i] = rawData.charCodeAt(i);
  return output;
}
