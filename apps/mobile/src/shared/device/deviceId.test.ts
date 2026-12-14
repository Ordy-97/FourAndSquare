// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getOrCreatePushDeviceId } from '../../modules/notifications/services/pushStorage.js';
import {
  DEVICE_ID_STORAGE_KEY,
  getExistingDeviceId,
  getOrCreateDeviceId,
  resetMemoryDeviceIdForTest,
} from './deviceId.js';

describe('shared deviceId', () => {
  beforeEach(() => {
    localStorage.clear();
    resetMemoryDeviceIdForTest();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    resetMemoryDeviceIdForTest();
  });

  it('creates a persistent device ID under fas_push_device_id when missing', () => {
    expect(getExistingDeviceId()).toBeNull();
    const id1 = getOrCreateDeviceId();
    expect(id1.length).toBeGreaterThan(8);
    expect(localStorage.getItem(DEVICE_ID_STORAGE_KEY)).toBe(id1);
    expect(getOrCreateDeviceId()).toBe(id1);
  });

  it('reuses an existing fas_push_device_id without overwriting it', () => {
    localStorage.setItem(DEVICE_ID_STORAGE_KEY, 'existing-device-123');
    expect(getOrCreateDeviceId()).toBe('existing-device-123');
    expect(localStorage.getItem(DEVICE_ID_STORAGE_KEY)).toBe('existing-device-123');
  });

  it('shares the exact same ID with push notifications getOrCreatePushDeviceId', () => {
    localStorage.setItem(DEVICE_ID_STORAGE_KEY, 'push-device-abc');
    expect(getOrCreatePushDeviceId()).toBe('push-device-abc');
    expect(getOrCreateDeviceId()).toBe('push-device-abc');

    localStorage.clear();
    const createdByPush = getOrCreatePushDeviceId();
    expect(getOrCreateDeviceId()).toBe(createdByPush);
  });

  it('falls back gracefully when crypto.randomUUID is unavailable', () => {
    vi.stubGlobal('crypto', {});
    const id = getOrCreateDeviceId();
    expect(id).toMatch(/^dev-\d+-\d+$/);
    expect(localStorage.getItem(DEVICE_ID_STORAGE_KEY)).toBe(id);
  });
});
