import { isNativePlatform } from '../../../shared/platform/index.js';
import { checkIsStandalone, detectPwaPlatform } from '../../../shared/pwa/index.js';
import { getCachedFcmPermission } from './fcmPushAdapter.js';
export {
  arrayBufferToBase64,
  hasMatchingApplicationServerKey,
  sanitizeVapidKey,
  urlBase64ToUint8Array,
} from './pushVapidEncoding.js';

export interface PushCapabilities {
  readonly isSupported: boolean;
  readonly isStandalone: boolean;
  readonly needsIosInstall: boolean;
  readonly permission: NotificationPermission | 'default';
}

const SW_READY_INITIAL_TIMEOUT_MS = 1500;
const SW_ACTIVATION_TIMEOUT_MS = 15_000;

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
  if (!sw.ready || typeof sw.ready.then !== 'function') return Promise.resolve(null);
  return Promise.race([
    sw.ready.catch(() => null),
    new Promise<null>((resolve) => {
      setTimeout(() => resolve(null), timeoutMs);
    }),
  ]);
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
      if (worker.state === 'activated' || worker.state === 'redundant') {
        cleanup(timer);
        resolve(worker.state === 'activated');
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
      return resolvedRegistered ?? (await waitSwReadyWithTimeout(SW_ACTIVATION_TIMEOUT_MS));
    }
  } catch {
    return await waitSwReadyWithTimeout(SW_READY_INITIAL_TIMEOUT_MS);
  }
  return null;
}
