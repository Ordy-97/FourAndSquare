import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { sendTestNotification } from './testPushNotification.js';
import * as notifModule from '../../notifications/index.js';

vi.mock('../../notifications/index.js', async () => {
  const actual = await vi.importActual<typeof import('../../notifications/index.js')>(
    '../../notifications/index.js',
  );
  return {
    ...actual,
    obtainPushSubscription: vi.fn().mockResolvedValue(null),
    saveSubscription: vi.fn().mockResolvedValue(undefined),
    invokeTargetedTestPush: vi.fn().mockResolvedValue({ sent: 0 }),
    ensurePushServiceWorker: vi.fn().mockResolvedValue(null),
  };
});

describe('sendTestNotification', () => {
  const originalNotification = globalThis.Notification;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    globalThis.Notification = originalNotification;
  });

  it('returns failure when Notification API is missing', async () => {
    // @ts-expect-error test override
    delete globalThis.Notification;
    const res = await sendTestNotification();
    expect(res.success).toBe(false);
    expect(res.method).toBe('none');
  });

  it('returns failure when permission is denied', async () => {
    Object.defineProperty(globalThis, 'Notification', {
      value: { permission: 'denied', requestPermission: vi.fn().mockResolvedValue('denied') },
      configurable: true,
      writable: true,
    });
    const res = await sendTestNotification();
    expect(res.success).toBe(false);
    expect(res.method).toBe('none');
  });

  it('returns success via edge-function when targeted send delivers > 0', async () => {
    Object.defineProperty(globalThis, 'Notification', {
      value: { permission: 'granted', requestPermission: vi.fn() },
      configurable: true,
      writable: true,
    });
    vi.mocked(notifModule.invokeTargetedTestPush).mockResolvedValueOnce({ sent: 1 });

    const res = await sendTestNotification('streak_at_risk');
    expect(res.success).toBe(true);
    expect(res.method).toBe('edge-function');
  });

  it('falls back to local service worker notification when edge function delivers 0', async () => {
    const showNotificationMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(globalThis, 'Notification', {
      value: { permission: 'granted', requestPermission: vi.fn() },
      configurable: true,
      writable: true,
    });
    vi.mocked(notifModule.invokeTargetedTestPush).mockResolvedValueOnce({ sent: 0 });
    vi.mocked(notifModule.ensurePushServiceWorker).mockResolvedValueOnce({
      showNotification: showNotificationMock,
    } as unknown as ServiceWorkerRegistration);

    const res = await sendTestNotification('arena_unlocked');
    expect(res.success).toBe(true);
    expect(res.method).toBe('local');
    expect(showNotificationMock).toHaveBeenCalled();
  });
});
