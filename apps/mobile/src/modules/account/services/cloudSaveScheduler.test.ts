import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CLOUD_SAVE_DEBOUNCE_MS, CLOUD_SAVE_MIN_INTERVAL_MS } from '../config/accountConfig.js';
import { createCloudSaveScheduler } from './cloudSaveScheduler.js';

describe('cloudSaveScheduler', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('debounces 30s after dirty and enforces 2-minute minimum interval', async () => {
    const onFlush = vi.fn().mockResolvedValue(true);
    const scheduler = createCloudSaveScheduler({
      isOnline: () => true,
      nowMs: () => Date.now(),
      onFlush,
    });

    scheduler.notifyDirty();
    await vi.advanceTimersByTimeAsync(CLOUD_SAVE_DEBOUNCE_MS - 1);
    expect(onFlush).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    expect(onFlush).toHaveBeenCalledTimes(1);

    // Second change 10s later should wait until 2 minutes have elapsed
    await vi.advanceTimersByTimeAsync(10_000);
    scheduler.notifyDirty();
    await vi.advanceTimersByTimeAsync(CLOUD_SAVE_DEBOUNCE_MS);
    expect(onFlush).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(CLOUD_SAVE_MIN_INTERVAL_MS);
    expect(onFlush).toHaveBeenCalledTimes(2);
    scheduler.dispose();
  });

  it('queues latest snapshot when offline and flushes when back online', async () => {
    let online = false;
    const onFlush = vi.fn().mockResolvedValue(true);
    const scheduler = createCloudSaveScheduler({
      isOnline: () => online,
      nowMs: () => Date.now(),
      onFlush,
    });

    scheduler.notifyDirty();
    await vi.advanceTimersByTimeAsync(CLOUD_SAVE_DEBOUNCE_MS);
    expect(onFlush).not.toHaveBeenCalled();

    online = true;
    await scheduler.notifyOnline();
    expect(onFlush).toHaveBeenCalledTimes(1);
    scheduler.dispose();
  });
});
