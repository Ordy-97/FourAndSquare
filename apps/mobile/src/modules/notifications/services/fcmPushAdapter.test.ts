// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const requestPermissionsMock = vi.fn();
const registerMock = vi.fn();
const addListenerMock = vi.fn();
const checkPermissionsMock = vi.fn();
const unregisterMock = vi.fn();

vi.mock('@capacitor/push-notifications', () => ({
  PushNotifications: {
    requestPermissions: (...args: unknown[]) => requestPermissionsMock(...args),
    register: (...args: unknown[]) => registerMock(...args),
    addListener: (...args: unknown[]) => addListenerMock(...args),
    checkPermissions: (...args: unknown[]) => checkPermissionsMock(...args),
    unregister: (...args: unknown[]) => unregisterMock(...args),
  },
}));

const {
  getCachedFcmPermission,
  getStoredFcmToken,
  normalizeNotificationRoute,
  requestFcmPermissionAndRegister,
  setCachedFcmPermission,
  setStoredFcmToken,
} = await import('./fcmPushAdapter.js');

describe('fcmPushAdapter', () => {
  beforeEach(() => {
    localStorage.clear();
    requestPermissionsMock.mockReset();
    registerMock.mockReset();
    addListenerMock.mockReset();
    checkPermissionsMock.mockReset();
    unregisterMock.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('normalizes notification click routes for HashRouter', () => {
    expect(normalizeNotificationRoute(undefined)).toBe('/');
    expect(normalizeNotificationRoute('/#/online')).toBe('/online');
    expect(normalizeNotificationRoute('/#/daily')).toBe('/daily');
    expect(normalizeNotificationRoute('https://fourandsquare.fr/#/daily')).toBe('/daily');
    expect(normalizeNotificationRoute('/settings')).toBe('/settings');
  });

  it('persists FCM token and permission state in localStorage', () => {
    expect(getStoredFcmToken()).toBeNull();
    expect(getCachedFcmPermission()).toBe('default');

    setStoredFcmToken('fcm-tok-123');
    setCachedFcmPermission('granted');

    expect(getStoredFcmToken()).toBe('fcm-tok-123');
    expect(getCachedFcmPermission()).toBe('granted');
  });

  it('requests Android 13+ permission and registers FCM token when granted', async () => {
    requestPermissionsMock.mockResolvedValue({ receive: 'granted' });
    registerMock.mockResolvedValue(undefined);
    addListenerMock.mockImplementation((eventName: string, cb: (t: { value: string }) => void) => {
      if (eventName === 'registration') {
        setTimeout(() => cb({ value: 'fcm-live-token' }), 0);
      }
      return Promise.resolve({ remove: vi.fn().mockResolvedValue(undefined) });
    });

    const res = await requestFcmPermissionAndRegister();
    expect(res).toEqual({ granted: true, token: 'fcm-live-token' });
    expect(getStoredFcmToken()).toBe('fcm-live-token');
    expect(getCachedFcmPermission()).toBe('granted');
  });

  it('does not register when permission is denied', async () => {
    requestPermissionsMock.mockResolvedValue({ receive: 'denied' });

    const res = await requestFcmPermissionAndRegister();
    expect(res).toEqual({ granted: false, token: null });
    expect(registerMock).not.toHaveBeenCalled();
    expect(getCachedFcmPermission()).toBe('denied');
  });
});
