// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  SHOP_UNLOCK_TOUR_ID,
  resetTourStorage,
  setTourStoragePort,
} from '../../../shared/tour/index.js';
import * as tourModule from '../../../shared/tour/index.js';
import { maybeRunShopUnlockTour } from './shopUnlockTourRunner.js';

function createMemoryPort() {
  const store = new Map<string, string>();
  return {
    getItem: async (k: string) => store.get(k) ?? null,
    setItem: async (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: async (k: string) => {
      store.delete(k);
    },
    clear: async () => {
      store.clear();
    },
  };
}

describe('maybeRunShopUnlockTour', () => {
  beforeEach(async () => {
    setTourStoragePort(createMemoryPort());
    await resetTourStorage();
    document.body.innerHTML = '';
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('calls proceed immediately when shop tab element is missing from DOM', async () => {
    const proceed = vi.fn();
    maybeRunShopUnlockTour(proceed);
    await vi.waitFor(() => expect(proceed).toHaveBeenCalledTimes(1));
  });

  it('calls proceed immediately when tour was already completed', async () => {
    document.body.innerHTML = '<button data-tour="shop-unlock-tab">Shop</button>';
    await tourModule.markTourCompleted(SHOP_UNLOCK_TOUR_ID);
    const spy = vi.spyOn(tourModule, 'createTourDriver');
    const proceed = vi.fn();

    maybeRunShopUnlockTour(proceed);
    await vi.waitFor(() => expect(proceed).toHaveBeenCalledTimes(1));
    expect(spy).not.toHaveBeenCalled();
  });

  it('runs driver spotlight and invokes proceed once when tour finishes', async () => {
    document.body.innerHTML = '<button data-tour="shop-unlock-tab">Shop</button>';
    let capturedCallbacks: tourModule.TourDriverCallbacks | undefined;
    const drive = vi.fn();
    const destroy = vi.fn();

    vi.spyOn(tourModule, 'createTourDriver').mockImplementation((_tour, callbacks) => {
      capturedCallbacks = callbacks;
      return { drive, destroy } as unknown as ReturnType<typeof tourModule.createTourDriver>;
    });

    const proceed = vi.fn();
    maybeRunShopUnlockTour(proceed);
    await vi.waitFor(() => expect(drive).toHaveBeenCalledWith(0));
    expect(proceed).not.toHaveBeenCalled();

    capturedCallbacks?.onTourComplete?.();
    capturedCallbacks?.onTourSkipped?.();
    expect(proceed).toHaveBeenCalledTimes(1);
    expect(tourModule.isTourDone(SHOP_UNLOCK_TOUR_ID)).toBe(true);
  });
});
