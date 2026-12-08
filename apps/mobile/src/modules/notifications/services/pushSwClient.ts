import { isNativePlatform } from '../../../shared/platform/index.js';
import { checkIsStandalone, detectPwaPlatform } from '../../../shared/pwa/index.js';
import { getCachedFcmPermission } from './fcmPushAdapter.js';

export interface PushCapabilities {
  readonly isSupported: boolean;
  readonly isStandalone: boolean;
  readonly needsIosInstall: boolean;
  readonly permission: NotificationPermission | 'default';
}

const SW_READY_INITIAL_TIMEOUT_MS = 1500;
const SW_ACTIVATION_TIMEOUT_MS = 15_000;

export function sanitizeVapidKey(raw: string): string {
  return raw
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .replace(/\s+/g, '');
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
  if (isNativePlatform()) {
    // Native prompts only after level 1, so isStandalone stays false.
    return {
      isSupported: true,
      isStandalone: false,
      needsIosInstall: false,
      permission: getCachedFcmPermission(),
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

function waitSwReadyWithTimeout(timeoutMs: number): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return Promise.resolve(null);
  }
  const sw = navigator.serviceWorker;
  if (!sw.ready || typeof sw.ready.then !== 'function') {
    return Promise.resolve(null);
  }
  const readyPromise = sw.ready.catch(() => null);
  const timeoutPromise = new Promise<null>((resolve) => {
    setTimeout(() => resolve(null), timeoutMs);
  });
  return Promise.race([readyPromise, timeoutPromise]);
}

function waitForWorkerActivation(
  worker: ServiceWorker,
  timeoutMs = SW_ACTIVATION_TIMEOUT_MS,
): Promise<boolean> {
  if (worker.state === 'activated') return Promise.resolve(true);
  if (worker.state === 'redundant') return Promise.resolve(false);
  return new Promise<boolean>((resolve) => {
    const cleanup = (timer: ReturnType<typeof setTimeout>) => {
      clearTimeout(timer);
      worker.removeEventListener('statechange', onStateChange);
    };
    const onStateChange = () => {
      if (worker.state === 'activated') {
        cleanup(timer);
        resolve(true);
      } else if (worker.state === 'redundant') {
        cleanup(timer);
        resolve(false);
      }
    };
    const timer = setTimeout(() => {
      worker.removeEventListener('statechange', onStateChange);
      resolve(false);
    }, timeoutMs);
    worker.addEventListener('statechange', onStateChange);
  });
}

async function resolveActiveRegistration(
  reg: ServiceWorkerRegistration | undefined,
): Promise<ServiceWorkerRegistration | null> {
  if (!reg) return null;
  if (reg.active) return reg;
  const pending = reg.installing ?? reg.waiting;
  if (pending) {
    await Promise.race([
      waitForWorkerActivation(pending, SW_ACTIVATION_TIMEOUT_MS),
      waitSwReadyWithTimeout(SW_ACTIVATION_TIMEOUT_MS),
    ]);
    if (reg.active) return reg;
    return await waitSwReadyWithTimeout(SW_READY_INITIAL_TIMEOUT_MS);
  }
  return await waitSwReadyWithTimeout(SW_READY_INITIAL_TIMEOUT_MS);
}

export async function ensurePushServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return null;
  const sw = navigator.serviceWorker;
  try {
    const existing =
      typeof sw.getRegistration === 'function' ? await sw.getRegistration() : undefined;
    const resolvedExisting = await resolveActiveRegistration(existing);
    if (resolvedExisting) return resolvedExisting;
    const ready = await waitSwReadyWithTimeout(SW_READY_INITIAL_TIMEOUT_MS);
    if (ready) return ready;
    if (typeof sw.register === 'function') {
      const registered = await sw.register('./sw.js', { scope: './' });
      const resolvedRegistered = await resolveActiveRegistration(registered);
      if (resolvedRegistered) return resolvedRegistered;
      return await waitSwReadyWithTimeout(SW_ACTIVATION_TIMEOUT_MS);
    }
  } catch {
    return await waitSwReadyWithTimeout(SW_READY_INITIAL_TIMEOUT_MS);
  }
  return null;
}

export function hasMatchingApplicationServerKey(
  sub: PushSubscription,
  expectedKey: Uint8Array,
): boolean {
  const rawKey = sub.options?.applicationServerKey;
  if (!rawKey) return true;
  const actual = new Uint8Array(rawKey);
  if (actual.byteLength !== expectedKey.byteLength) return false;
  for (let i = 0; i < actual.byteLength; i += 1) {
    if (actual[i] !== expectedKey[i]) return false;
  }
  return true;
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
  const cleaned = sanitizeVapidKey(base64String);
  const padding = '='.repeat((4 - (cleaned.length % 4)) % 4);
  const base64 = (cleaned + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = typeof window !== 'undefined' ? window.atob(base64) : '';
  const output = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) output[i] = rawData.charCodeAt(i);
  return output;
}
