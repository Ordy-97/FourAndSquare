import {
  ensurePushServiceWorker,
  invokeTargetedTestPush,
  obtainPushSubscription,
  pickClientPushMessage,
  saveSubscription,
  type PushGameSnapshot,
  type PushScenario,
} from '../../notifications/index.js';
import { i18n } from '../../../shared/i18n/index.js';

export interface TestNotificationResult {
  readonly success: boolean;
  readonly method: 'edge-function' | 'local' | 'none';
  readonly message: string;
}

const DEFAULT_SNAPSHOT: PushGameSnapshot = {
  currentLevel: 1,
  winStreak: 0,
  lives: 5,
  isArenaUnlocked: false,
  completedLevelsCount: 0,
};

async function ensureNotificationPermission(): Promise<boolean> {
  if (typeof Notification === 'undefined') return false;
  if (Notification.permission === 'granted') return true;
  return (await Notification.requestPermission()) === 'granted';
}

async function syncSubscription(snapshot: PushGameSnapshot): Promise<void> {
  try {
    const sub = await obtainPushSubscription();
    if (sub) await saveSubscription(sub, snapshot);
  } catch (err) {
    console.warn('[Push Test] Subscription sync warning:', err);
  }
}

async function triggerLocalNotification(
  scenario: PushScenario,
  snapshot: PushGameSnapshot,
): Promise<boolean> {
  const reg = await ensurePushServiceWorker();
  if (!reg) return false;
  const preview = pickClientPushMessage(
    {
      locale: i18n.language.startsWith('en') ? 'en' : 'fr',
      currentLevel: snapshot.currentLevel,
      winStreak: snapshot.winStreak,
      lives: snapshot.lives,
      isArenaUnlocked: snapshot.isArenaUnlocked,
      daysInactive: 2,
    },
    { scenario },
  );
  try {
    await reg.showNotification(preview.title, {
      body: preview.body,
      icon: './logo.png',
      badge: './logo.png',
      tag: 'fas-test',
      data: { url: preview.url },
    });
    return true;
  } catch {
    return false;
  }
}

export async function sendTestNotification(
  scenario: PushScenario = 'auto',
  snapshot: PushGameSnapshot = DEFAULT_SNAPSHOT,
): Promise<TestNotificationResult> {
  const hasPermission = await ensureNotificationPermission();
  if (!hasPermission) {
    return {
      success: false,
      method: 'none',
      message: 'Permission de notification non accordée dans le navigateur.',
    };
  }
  await syncSubscription(snapshot);
  try {
    const remote = await invokeTargetedTestPush(scenario, snapshot);
    if (remote.sent > 0) {
      return {
        success: true,
        method: 'edge-function',
        message: 'Notification Web Push ciblée envoyée sur cet appareil !',
      };
    }
  } catch {
    // Fallback to local Service Worker notification
  }
  if (await triggerLocalNotification(scenario, snapshot)) {
    return {
      success: true,
      method: 'local',
      message: 'Notification affichée directement via le Service Worker !',
    };
  }
  return {
    success: false,
    method: 'none',
    message: 'Impossible de déclencher la notification (Service Worker indisponible).',
  };
}
