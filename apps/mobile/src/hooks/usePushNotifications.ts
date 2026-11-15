import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../services/supabaseClient.js';

export interface UsePushNotificationsResult {
  readonly isSupported: boolean;
  readonly isSubscribed: boolean;
  readonly permission: NotificationPermission | 'default';
  readonly loading: boolean;
  readonly requestPermission: () => Promise<boolean>;
  readonly unsubscribe: () => Promise<boolean>;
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

function getVapidKey(): string | null {
  return import.meta.env.VITE_VAPID_PUBLIC_KEY || null;
}

function isPushAvailable(): boolean {
  return Boolean(
    typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window,
  );
}

async function getRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return null;
  const sw = navigator.serviceWorker;
  try {
    if (typeof sw.getRegistration === 'function') {
      const existing = await sw.getRegistration();
      if (existing) return existing;
    }
    if (typeof sw.register === 'function') return await sw.register('./sw.js');
  } catch {
    // Fallback to ready
  }
  return null;
}

export async function saveSubscription(sub: PushSubscription): Promise<void> {
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id ?? null;
  const p256dh = arrayBufferToBase64(sub.getKey('p256dh'));
  const auth = arrayBufferToBase64(sub.getKey('auth'));
  const { error } = await supabase
    .from('push_subscriptions')
    .upsert({ endpoint: sub.endpoint, p256dh, auth, user_id: userId }, { onConflict: 'endpoint' });
  if (error) throw error;
}

export async function obtainPushSubscription(): Promise<PushSubscription | null> {
  const reg = (await getRegistration()) ?? (await navigator.serviceWorker.ready);
  if (!reg) return null;
  const existing = await reg.pushManager.getSubscription();
  if (existing) return existing;
  const vapidKey = getVapidKey();
  if (!vapidKey) return null;
  return reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(vapidKey) as unknown as BufferSource,
  });
}

async function removePushSubscription(): Promise<void> {
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription();
  if (sub) {
    await sub.unsubscribe();
    await supabase.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
  }
}

function useSubscribedStatus(isSupported: boolean) {
  const [isSubscribed, setIsSubscribed] = useState(false);
  useEffect(() => {
    if (!isSupported) return;
    let active = true;
    void navigator.serviceWorker.ready
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => {
        if (active) setIsSubscribed(Boolean(sub));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isSupported]);
  return [isSubscribed, setIsSubscribed] as const;
}

export function usePushNotifications(): UsePushNotificationsResult {
  const [isSupported] = useState(isPushAvailable);
  const [isSubscribed, setIsSubscribed] = useSubscribedStatus(isSupported);
  const [loading, setLoading] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission | 'default'>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'default',
  );

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!isSupported) return false;
    setLoading(true);
    try {
      const perm = await Notification.requestPermission();
      setPermission(perm);
      if (perm !== 'granted') return false;
      const sub = await obtainPushSubscription();
      if (!sub) return false;
      await saveSubscription(sub);
      setIsSubscribed(true);
      return true;
    } catch {
      return false;
    } finally {
      setLoading(false);
    }
  }, [isSupported, setIsSubscribed]);

  const unsubscribe = useCallback(async (): Promise<boolean> => {
    if (!isSupported) return false;
    setLoading(true);
    try {
      await removePushSubscription();
      setIsSubscribed(false);
      return true;
    } catch {
      return false;
    } finally {
      setLoading(false);
    }
  }, [isSupported, setIsSubscribed]);

  return { isSupported, isSubscribed, permission, loading, requestPermission, unsubscribe };
}
