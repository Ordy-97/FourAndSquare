import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { sendTestNotification } from './testPushNotification.js';
import { supabase } from '../../../services/supabaseClient.js';

vi.mock('../../../services/supabaseClient.js', () => ({
  supabase: {
    functions: {
      invoke: vi.fn(),
    },
  },
}));

vi.mock('../../../hooks/usePushNotifications.js', () => ({
  obtainPushSubscription: vi.fn().mockResolvedValue(null),
  saveSubscription: vi.fn().mockResolvedValue(undefined),
}));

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
      value: {
        permission: 'denied',
        requestPermission: vi.fn().mockResolvedValue('denied'),
      },
      configurable: true,
      writable: true,
    });

    const res = await sendTestNotification();
    expect(res.success).toBe(false);
    expect(res.method).toBe('none');
  });

  it('returns success via edge-function when invoke delivers > 0', async () => {
    Object.defineProperty(globalThis, 'Notification', {
      value: { permission: 'granted', requestPermission: vi.fn() },
      configurable: true,
      writable: true,
    });

    vi.mocked(supabase.functions.invoke).mockResolvedValueOnce({
      data: { sent: 1 },
      error: null,
    });

    const res = await sendTestNotification();
    expect(res.success).toBe(true);
    expect(res.method).toBe('edge-function');
  });

  it('falls back to local service worker when edge function delivers 0', async () => {
    const showNotificationMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(globalThis, 'Notification', {
      value: { permission: 'granted', requestPermission: vi.fn() },
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis.navigator, 'serviceWorker', {
      value: { ready: Promise.resolve({ showNotification: showNotificationMock }) },
      configurable: true,
      writable: true,
    });

    vi.mocked(supabase.functions.invoke).mockResolvedValueOnce({
      data: { sent: 0 },
      error: null,
    });

    const res = await sendTestNotification();
    expect(res.success).toBe(true);
    expect(res.method).toBe('local');
    expect(showNotificationMock).toHaveBeenCalled();
  });
});
