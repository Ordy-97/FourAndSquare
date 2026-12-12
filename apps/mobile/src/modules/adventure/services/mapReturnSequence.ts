import { SHOP_UNLOCK_LEVEL } from '../../economy/index.js';
import { requestOverlaySlot } from '../../../shared/lib/overlaySlot.js';
import type { SequenceContext } from '../model/sequenceTypes.js';
import { executeObjectivePhase, type ObjectivePhaseParams } from './mapScrollUtils.js';
import { maybeRunShopUnlockTour } from './shopUnlockTourRunner.js';

export interface MapReturnTimer {
  current: ReturnType<typeof setTimeout> | null;
}

function queueLevelModal(
  params: ObjectivePhaseParams,
  toLevel: number,
  onOpened: () => void,
  timerRef: MapReturnTimer,
): () => void {
  return requestOverlaySlot('levelModal', (release) => {
    timerRef.current = executeObjectivePhase(params, toLevel, onOpened);
    // A locked-chapter or missing target never opens a modal: free the slot immediately.
    if (timerRef.current === null) release();
  });
}

/**
 * Back on the map after "Next": shop unlock tour or any pending side action runs first while
 * levelModal waits in overlaySlot, then levelModal opens once all side actions close.
 */
export function runMapReturnSequence(
  params: ObjectivePhaseParams,
  context: SequenceContext,
  onOpened: () => void,
  timerRef: MapReturnTimer,
): () => void {
  const toLevel = context.toLevelNumber ?? 0;
  let cancelModal: (() => void) | null = null;
  let cancelTour: (() => void) | null = null;
  const openModal = () => {
    cancelModal = queueLevelModal(params, toLevel, onOpened, timerRef);
  };

  if (context.isVictory && toLevel === SHOP_UNLOCK_LEVEL) {
    const cancelSlot = requestOverlaySlot('shopTour', (release) => {
      cancelTour = maybeRunShopUnlockTour(() => {
        release();
        openModal();
      });
    });
    return () => {
      cancelTour?.();
      cancelSlot();
      cancelModal?.();
    };
  }
  openModal();
  return () => cancelModal?.();
}
