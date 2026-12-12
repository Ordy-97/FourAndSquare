import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  holdOverlaySlotIfFree,
  isOverlaySlotBusy,
  releaseOverlaySlot,
  requestOverlaySlot,
  resetOverlaySlots,
  setMapAnimationActive,
} from './overlaySlot.js';

describe('overlaySlot', () => {
  beforeEach(resetOverlaySlots);

  it('grants immediately when free and marks the slot busy', () => {
    const granted = vi.fn();
    requestOverlaySlot('push', granted);
    expect(granted).toHaveBeenCalledTimes(1);
    expect(isOverlaySlotBusy()).toBe(true);
  });

  it('prioritizes side actions before levelModal and resumes levelModal afterward', () => {
    const order: string[] = [];
    setMapAnimationActive(true);
    requestOverlaySlot('levelModal', () => order.push('levelModal'));
    requestOverlaySlot('push', () => order.push('push'));
    requestOverlaySlot('shopTour', () => order.push('shopTour'));
    expect(order).toEqual([]);

    setMapAnimationActive(false);
    expect(order).toEqual(['shopTour']);
    releaseOverlaySlot('shopTour');
    expect(order).toEqual(['shopTour', 'push']);
    releaseOverlaySlot('push');
    expect(order).toEqual(['shopTour', 'push', 'levelModal']);
    releaseOverlaySlot('levelModal');
    expect(isOverlaySlotBusy()).toBe(false);
  });

  it('queues pwaInstall and saveTransfer before levelModal', () => {
    const order: string[] = [];
    setMapAnimationActive(true);
    requestOverlaySlot('levelModal', () => order.push('levelModal'));
    requestOverlaySlot('pwaInstall', () => order.push('pwaInstall'));
    requestOverlaySlot('saveTransfer', () => order.push('saveTransfer'));
    setMapAnimationActive(false);
    expect(order).toEqual(['pwaInstall']);
    releaseOverlaySlot('pwaInstall');
    expect(order).toEqual(['pwaInstall', 'saveTransfer']);
    releaseOverlaySlot('saveTransfer');
    expect(order).toEqual(['pwaInstall', 'saveTransfer', 'levelModal']);
  });

  it('cancels a queued request without granting it', () => {
    const modal = vi.fn();
    requestOverlaySlot('push', () => undefined);
    const cancel = requestOverlaySlot('levelModal', modal);
    cancel();
    releaseOverlaySlot('push');
    expect(modal).not.toHaveBeenCalled();
    expect(isOverlaySlotBusy()).toBe(false);
  });

  it('holds and releases slot cleanly for manual modal opens', () => {
    const release = holdOverlaySlotIfFree('levelModal');
    expect(isOverlaySlotBusy()).toBe(true);
    const push = vi.fn();
    requestOverlaySlot('push', push);
    expect(push).not.toHaveBeenCalled();
    release();
    expect(push).toHaveBeenCalledTimes(1);
  });
});
