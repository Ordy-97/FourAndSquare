import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ensurePushServiceWorker, urlBase64ToUint8Array } from './pushSwClient.js';
import { subscribeAndSyncPush } from './pushSubscriptionService.js';

vi.mock('../../../services/supabaseClient.js', () => {
  const upsertMock = vi.fn().mockResolvedValue({ error: null });
  return {
    supabase: {
      from: vi.fn().mockReturnValue({ upsert: upsertMock }),
      auth: {
        getSession: vi.fn().mockResolvedValue({
          data: { session: { user: { id: 'test-user' } } },
        }),
      },
    },
  };
});

const SNAPSHOT = {
  currentLevel: 2,
  winStreak: 1,
  lives: 5,
  isArenaUnlocked: false,
  completedLevelsCount: 1,
};

function setOnline(online: boolean): void {
  Object.defineProperty(globalThis.navigator, 'onLine', {
    value: online,
    configurable: true,
    writable: true,
  });
}

function mockBrowserApis(
  reg: unknown,
  readyPromise: Promise<unknown> = Promise.resolve(reg),
): void {
  Object.defineProperty(globalThis, 'Notification', {
    value: { permission: 'granted', requestPermission: vi.fn().mockResolvedValue('granted') },
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'PushManager', {
    value: {},
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis.navigator, 'serviceWorker', {
    value: {
      getRegistration: vi.fn().mockResolvedValue(reg),
      ready: readyPromise,
      register: vi.fn().mockResolvedValue(reg),
    },
    configurable: true,
    writable: true,
  });
}

describe('pushSwClient & subscribeAndSyncPush', () => {
  const originalNotification = globalThis.Notification;

  beforeEach(() => {
    vi.clearAllMocks();
    setOnline(true);
    vi.stubEnv('VITE_VAPID_PUBLIC_KEY', '  "SGVsbG8="\n  ');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    setOnline(true);
    globalThis.Notification = originalNotification;
  });

  it('sanitizes whitespace, newlines and quotes in VAPID public keys', () => {
    const bytes = urlBase64ToUint8Array('  "SGVs\nbG8="  ');
    expect(Array.from(bytes)).toEqual([72, 101, 108, 108, 111]);
  });

  it('waits for serviceWorker.ready when existing registration has no active worker yet', async () => {
    const pendingWorker = {
      state: 'installing',
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
    const installingReg = { active: null, installing: pendingWorker };
    const activeReg = { active: { state: 'activated' } };
    mockBrowserApis(installingReg, Promise.resolve(activeReg));

    const resolved = await ensurePushServiceWorker();
    expect(resolved).toBe(activeReg);
  });

  it('returns offline errorReason when navigator.onLine is false', async () => {
    setOnline(false);
    mockBrowserApis({ active: { state: 'activated' }, pushManager: {} });
    const res = await subscribeAndSyncPush(SNAPSHOT);
    expect(res).toEqual({ ok: false, errorReason: 'offline' });
  });

  it('maps NotAllowedError to permission_denied and AbortError to subscribe_failed with detail', async () => {
    const abortErr = Object.assign(new Error('Push service error'), { name: 'AbortError' });
    const regAbort = {
      active: { state: 'activated' },
      pushManager: {
        getSubscription: vi.fn().mockResolvedValue(null),
        subscribe: vi.fn().mockRejectedValue(abortErr),
      },
    };
    mockBrowserApis(regAbort);
    const resAbort = await subscribeAndSyncPush(SNAPSHOT);
    expect(resAbort.ok).toBe(false);
    expect(resAbort.errorReason).toBe('subscribe_failed');
    expect(resAbort.errorDetail).toContain('AbortError');

    const deniedErr = Object.assign(new Error('Denied by user'), { name: 'NotAllowedError' });
    regAbort.pushManager.subscribe = vi.fn().mockRejectedValue(deniedErr);
    const resDenied = await subscribeAndSyncPush(SNAPSHOT);
    expect(resDenied.ok).toBe(false);
    expect(resDenied.errorReason).toBe('permission_denied');
  });

  it('unsubscribes mismatched VAPID subscription and recovers on InvalidStateError', async () => {
    const oldUnsubscribe = vi.fn().mockResolvedValue(true);
    const staleSub = {
      endpoint: 'https://push.example.com/old',
      options: { applicationServerKey: new Uint8Array([1, 2, 3]).buffer },
      unsubscribe: oldUnsubscribe,
    };
    const freshSub = {
      endpoint: 'https://push.example.com/new',
      getKey: vi.fn(() => new Uint8Array([7, 8]).buffer),
    };
    const invalidErr = Object.assign(new Error('No active SW'), { name: 'InvalidStateError' });
    const subscribe = vi.fn().mockRejectedValueOnce(invalidErr).mockResolvedValueOnce(freshSub);
    const reg = {
      active: { state: 'activated' },
      pushManager: {
        getSubscription: vi.fn().mockResolvedValue(staleSub),
        subscribe,
      },
    };
    mockBrowserApis(reg);

    const res = await subscribeAndSyncPush(SNAPSHOT);
    expect(res).toEqual({ ok: true });
    expect(oldUnsubscribe).toHaveBeenCalledTimes(2);
    expect(subscribe).toHaveBeenCalledTimes(2);
  });
});
