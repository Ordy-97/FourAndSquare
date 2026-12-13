import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SHOP_UNLOCK_LEVEL } from '../../economy/index.js';
import {
  holdOverlaySlotIfFree,
  isOverlaySlotBusy,
  releaseOverlaySlot,
  requestOverlaySlot,
  resetOverlaySlots,
} from '../../../shared/lib/overlaySlot.js';
import type { SequenceContext } from '../model/sequenceTypes.js';
import { runMapReturnSequence } from './mapReturnSequence.js';

const executeObjectivePhase = vi.hoisted(() => vi.fn());
const maybeRunShopUnlockTour = vi.hoisted(() => vi.fn());

vi.mock('./mapScrollUtils.js', () => ({ executeObjectivePhase }));
vi.mock('./shopUnlockTourRunner.js', () => ({ maybeRunShopUnlockTour }));

const PARAMS = {
  chapters: [],
  allLevels: [],
  isChapterUnlocked: () => true,
  openObjective: vi.fn(),
};

function ctx(toLevelNumber: number): SequenceContext {
  return { toLevelNumber, isVictory: true, autoOpenNext: true } as unknown as SequenceContext;
}

describe('runMapReturnSequence', () => {
  beforeEach(() => {
    resetOverlaySlots();
    executeObjectivePhase.mockReset().mockReturnValue(setTimeout(() => undefined, 0));
    maybeRunShopUnlockTour.mockReset();
  });

  it('opens the next level modal right away when nothing else is pending', () => {
    runMapReturnSequence(PARAMS, ctx(5), vi.fn(), { current: null });
    expect(executeObjectivePhase).toHaveBeenCalledWith(PARAMS, 5, expect.any(Function));
  });

  it('pauses the level modal while a prompt or sheet holds the slot, then resumes', () => {
    const releaseSave = holdOverlaySlotIfFree('saveTransfer');
    runMapReturnSequence(PARAMS, ctx(5), vi.fn(), { current: null });
    expect(executeObjectivePhase).not.toHaveBeenCalled();
    releaseSave();
    expect(executeObjectivePhase).toHaveBeenCalledTimes(1);
  });

  it('runs the shop unlock tour first, then any pending prompt, then the level modal', () => {
    let finishTour: () => void = () => undefined;
    maybeRunShopUnlockTour.mockImplementation((proceed: () => void) => {
      finishTour = proceed;
      return vi.fn();
    });
    runMapReturnSequence(PARAMS, ctx(SHOP_UNLOCK_LEVEL), vi.fn(), { current: null });
    expect(maybeRunShopUnlockTour).toHaveBeenCalledTimes(1);
    const push = vi.fn();
    requestOverlaySlot('push', push);
    expect(push).not.toHaveBeenCalled();
    expect(executeObjectivePhase).not.toHaveBeenCalled();

    finishTour();
    expect(push).toHaveBeenCalledTimes(1);
    expect(executeObjectivePhase).not.toHaveBeenCalled();

    releaseOverlaySlot('push');
    expect(executeObjectivePhase).toHaveBeenCalledTimes(1);
  });

  it('a prompt requested after level modal opens waits until the modal closes', () => {
    runMapReturnSequence(PARAMS, ctx(5), vi.fn(), { current: null });
    const push = vi.fn();
    requestOverlaySlot('push', push);
    expect(push).not.toHaveBeenCalled();
    releaseOverlaySlot('levelModal');
    expect(push).toHaveBeenCalledTimes(1);
  });

  it('frees the slot when the target chapter is locked or missing', () => {
    executeObjectivePhase.mockReturnValue(null);
    runMapReturnSequence(PARAMS, ctx(9), vi.fn(), { current: null });
    expect(isOverlaySlotBusy()).toBe(false);
  });

  it('cancel removes a pending level modal request', () => {
    requestOverlaySlot('push', () => undefined);
    const cancel = runMapReturnSequence(PARAMS, ctx(5), vi.fn(), { current: null });
    cancel();
    releaseOverlaySlot('push');
    expect(executeObjectivePhase).not.toHaveBeenCalled();
  });
});
