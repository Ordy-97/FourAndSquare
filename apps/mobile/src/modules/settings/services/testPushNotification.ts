import { supabase } from '../../../services/supabaseClient.js';
import { obtainPushSubscription, saveSubscription } from '../../../hooks/usePushNotifications.js';

export interface TestNotificationResult {
  readonly success: boolean;
  readonly method: 'edge-function' | 'local' | 'none';
  readonly message: string;
}

async function ensureNotificationPermission(): Promise<boolean> {
  if (typeof Notification === 'undefined') return false;
  if (Notification.permission === 'granted') return true;
  const perm = await Notification.requestPermission();
  return perm === 'granted';
}

async function syncSubscription(): Promise<void> {
  try {
    const sub = await obtainPushSubscription();
    if (sub) {
      await saveSubscription(sub);
    }
  } catch (err) {
    console.warn('[Push Test] Subscription sync warning:', err);
  }
}

async function triggerLocalNotification(): Promise<boolean> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return false;
  try {
    const reg = await navigator.serviceWorker.ready;
    await reg.showNotification('FourAndSquare (Test Direct)', {
      body: 'Notification de test reçue en direct sur le Service Worker ! 🎮',
      icon: '/faslogo.png',
      badge: '/faslogo.png',
      data: { url: '/#/' },
    });
    return true;
  } catch {
    return false;
  }
}

async function invokeSendPush(): Promise<number> {
  const { data, error } = await supabase.functions.invoke<{ sent?: number }>('send-push', {
    body: {
      title: 'FourAndSquare (Test Dev)',
      body: 'Bravo ! Votre système de notification Web Push fonctionne parfaitement 🎮',
      url: '/#/',
    },
  });
  if (error || !data) return 0;
  return data.sent ?? 0;
}

export async function sendTestNotification(): Promise<TestNotificationResult> {
  const hasPermission = await ensureNotificationPermission();
  if (!hasPermission) {
    return {
      success: false,
      method: 'none',
      message: 'Permission de notification non accordée dans le navigateur.',
    };
  }

  await syncSubscription();

  try {
    const sent = await invokeSendPush();
    if (sent > 0) {
      return {
        success: true,
        method: 'edge-function',
        message: `Notification reçue avec succès sur votre ordinateur (${sent} envoyée) ! 🎮`,
      };
    }
  } catch {
    // Fallback to local notification
  }

  const shown = await triggerLocalNotification();
  if (shown) {
    return {
      success: true,
      method: 'local',
      message: 'Notification de test affichée directement via le Service Worker !',
    };
  }

  return {
    success: false,
    method: 'none',
    message: 'Impossible de déclencher la notification (service worker non actif).',
  };
}
