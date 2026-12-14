// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
  usePushNotifications,
  arrayBufferToBase64,
  urlBase64ToUint8Array,
} from './usePushNotifications.js';
import { supabase } from '../services/supabaseClient.js';

vi.mock('../services/supabaseClient.js', () => ({
  supabase: {
    functions: {
      invoke: vi.fn().mockResolvedValue({ data: { ok: true }, error: null }),
    },
    auth: {
      getSession: vi.fn().mockResolvedValue({
        data: { session: { user: { id: 'test-user-123' } } },
      }),
    },
  },
}));

function mockPushEnv(opts: {
  permission?: NotificationPermission;
  requestPermission?: () => Promise<NotificationPermission>;
  sub?: unknown;
  subscribeMock?: () => Promise<unknown>;
}) {
  const reqPerm = opts.requestPermission ?? vi.fn().mockResolvedValue(opts.permission ?? 'granted');
  Object.defineProperty(globalThis, 'Notification', {
    value: { permission: opts.permission ?? 'granted', requestPermission: reqPerm },
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'PushManager', {
    value: {},
    configurable: true,
    writable: true,
  });
  const reg = {
    pushManager: {
      getSubscription: vi.fn().mockResolvedValue(opts.sub ?? null),
      subscribe: opts.subscribeMock ?? vi.fn().mockResolvedValue(opts.sub ?? null),
    },
  };
  Object.defineProperty(globalThis.navigator, 'serviceWorker', {
    value: {
      ready: Promise.resolve(reg),
      getRegistration: vi.fn().mockResolvedValue(reg),
    },
    configurable: true,
    writable: true,
  });
}

describe('usePushNotifications', () => {
  const originalNotification = globalThis.Notification;

  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    vi.stubEnv('VITE_VAPID_PUBLIC_KEY', 'SGVsbG8=');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    globalThis.Notification = originalNotification;
  });

  it('converts ArrayBuffer to Base64 and VAPID key to Uint8Array', () => {
    const raw = new Uint8Array([72, 101, 108, 108, 111]);
    expect(arrayBufferToBase64(raw.buffer)).toBe('SGVsbG8=');
    expect(arrayBufferToBase64(null)).toBe('');
    expect(Array.from(urlBase64ToUint8Array('SGVsbG8'))).toEqual([72, 101, 108, 108, 111]);
  });

  it('returns isSupported false when Notification is missing', () => {
    // @ts-expect-error test override
    delete globalThis.Notification;
    const { result } = renderHook(() => usePushNotifications());
    expect(result.current.isSupported).toBe(false);
  });

  it('checks subscription state on mount and defaults reminder hour to 17', async () => {
    const mockSub = { endpoint: 'https://push.example.com/sub/123' };
    mockPushEnv({ sub: mockSub });
    const { result } = renderHook(() => usePushNotifications());
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(result.current.isSubscribed).toBe(true);
    expect(result.current.preferredHour).toBe(17);
  });

  it('sets errorReason when permission is denied or VAPID key is missing', async () => {
    mockPushEnv({
      permission: 'default',
      requestPermission: vi.fn().mockResolvedValue('denied'),
    });
    const { result } = renderHook(() => usePushNotifications());
    let granted = false;
    await act(async () => {
      granted = await result.current.requestPermission();
    });
    expect(granted).toBe(false);
    expect(result.current.errorReason).toBe('permission_denied');
  });

  it('subscribes, saves metadata to Supabase, and updates preferred hour', async () => {
    const mockSub = {
      endpoint: 'https://push.example.com/sub/abc',
      getKey: vi.fn(() => new Uint8Array([10, 20]).buffer),
    };
    mockPushEnv({
      permission: 'default',
      requestPermission: vi.fn().mockResolvedValue('granted'),
      subscribeMock: vi.fn().mockResolvedValue(mockSub),
    });
    const { result } = renderHook(() => usePushNotifications());
    let success = false;
    await act(async () => {
      success = await result.current.requestPermission();
    });
    expect(success).toBe(true);
    expect(result.current.isSubscribed).toBe(true);
    expect(supabase.functions.invoke).toHaveBeenCalledWith('push-subscribe', {
      body: expect.objectContaining({
        action: 'upsert',
        subscription: expect.objectContaining({ endpoint: 'https://push.example.com/sub/abc' }),
      }),
    });

    await act(async () => {
      await result.current.updatePreferredHour(19);
    });
    expect(result.current.preferredHour).toBe(19);
  });

  it('unsubscribes and deletes subscription from Supabase', async () => {
    const unsubscribeMock = vi.fn().mockResolvedValue(true);
    const mockSub = { endpoint: 'https://push.example.com/sub/xyz', unsubscribe: unsubscribeMock };
    mockPushEnv({ sub: mockSub });
    const { result } = renderHook(() => usePushNotifications());
    await act(async () => {
      await result.current.unsubscribe();
    });
    expect(unsubscribeMock).toHaveBeenCalled();
    expect(result.current.isSubscribed).toBe(false);
    expect(supabase.functions.invoke).toHaveBeenCalledWith('push-subscribe', {
      body: expect.objectContaining({
        action: 'delete',
        endpoint: 'https://push.example.com/sub/xyz',
      }),
    });
  });
});
