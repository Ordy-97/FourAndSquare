import type { PluginListenerHandle } from '@capacitor/core';
import { PushNotifications, type ActionPerformed } from '@capacitor/push-notifications';

const FCM_TOKEN_KEY = 'fas_fcm_token';
const FCM_PERMISSION_KEY = 'fas_fcm_permission';
const REGISTER_TIMEOUT_MS = 12_000;

export function getStoredFcmToken(): string | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    return localStorage.getItem(FCM_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredFcmToken(token: string | null): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (token) localStorage.setItem(FCM_TOKEN_KEY, token);
    else localStorage.removeItem(FCM_TOKEN_KEY);
  } catch {
    // Ignore storage write errors
  }
}

export function getCachedFcmPermission(): NotificationPermission | 'default' {
  if (typeof localStorage === 'undefined') return 'default';
  try {
    const val = localStorage.getItem(FCM_PERMISSION_KEY);
    if (val === 'granted' || val === 'denied') return val;
    return 'default';
  } catch {
    return 'default';
  }
}

export function setCachedFcmPermission(perm: NotificationPermission | 'default'): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(FCM_PERMISSION_KEY, perm);
  } catch {
    // Ignore storage write errors
  }
}

export function normalizeNotificationRoute(rawUrl?: string): string {
  if (!rawUrl) return '/';
  const trimmed = rawUrl.trim();
  const hashIdx = trimmed.indexOf('#');
  if (hashIdx >= 0) {
    const afterHash = trimmed.slice(hashIdx + 1);
    return afterHash.startsWith('/') ? afterHash : `/${afterHash}`;
  }
  return trimmed.startsWith('/') ? trimmed : '/';
}

export async function refreshFcmPermissionState(): Promise<NotificationPermission | 'default'> {
  try {
    const status = await PushNotifications.checkPermissions();
    const mapped: NotificationPermission | 'default' =
      status.receive === 'granted' ? 'granted' : status.receive === 'denied' ? 'denied' : 'default';
    setCachedFcmPermission(mapped);
    return mapped;
  } catch {
    return getCachedFcmPermission();
  }
}

async function waitForFcmToken(): Promise<string | null> {
  const handles: PluginListenerHandle[] = [];
  const cleanup = () => {
    for (const h of handles) void h.remove().catch(() => undefined);
  };
  return await new Promise<string | null>((resolve) => {
    const timer = setTimeout(() => {
      cleanup();
      resolve(null);
    }, REGISTER_TIMEOUT_MS);

    void PushNotifications.addListener('registration', (token) => {
      clearTimeout(timer);
      cleanup();
      setStoredFcmToken(token.value);
      resolve(token.value);
    }).then((h) => handles.push(h));

    void PushNotifications.addListener('registrationError', () => {
      clearTimeout(timer);
      cleanup();
      resolve(null);
    }).then((h) => handles.push(h));

    void PushNotifications.register().catch(() => {
      clearTimeout(timer);
      cleanup();
      resolve(null);
    });
  });
}

export async function requestFcmPermissionAndRegister(): Promise<{
  readonly granted: boolean;
  readonly token: string | null;
}> {
  const perm = await PushNotifications.requestPermissions();
  const granted = perm.receive === 'granted';
  setCachedFcmPermission(granted ? 'granted' : 'denied');
  if (!granted) return { granted: false, token: null };
  const token = await waitForFcmToken();
  return { granted: true, token };
}

export async function unregisterFcm(): Promise<void> {
  const existing = getStoredFcmToken();
  setStoredFcmToken(null);
  if (!existing) return;
  try {
    await PushNotifications.unregister();
  } catch {
    // Ignore native unregister errors
  }
}

export function attachFcmTapListener(onNavigate: (route: string) => void): () => void {
  let active = true;
  let handle: PluginListenerHandle | null = null;
  void PushNotifications.addListener('pushNotificationActionPerformed', (ev: ActionPerformed) => {
    if (!active) return;
    const data = ev.notification?.data as Record<string, unknown> | undefined;
    const rawUrl = typeof data?.url === 'string' ? data.url : undefined;
    onNavigate(normalizeNotificationRoute(rawUrl));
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
