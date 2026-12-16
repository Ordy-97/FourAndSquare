import { isFeatureEnabled } from '../../../shared/config/index.js';
import { releaseOverlaySlot, requestOverlaySlot } from '../../../shared/lib/overlaySlot.js';
import { useAccountStore } from '../../account/index.js';
import { useDiscoveryStore } from '../../discovery/index.js';
import { SHOP_UNLOCK_LEVEL } from '../../economy/index.js';
import { SEQUENCE_DURATIONS } from '../config/sequenceConfig.js';
import type { SequenceContext } from '../model/sequenceTypes.js';
import { executeObjectivePhase, type ObjectivePhaseParams } from './mapScrollUtils.js';
import { maybeRunShopUnlockTour } from './shopUnlockTourRunner.js';

export interface MapReturnTimer {
  current: ReturnType<typeof setTimeout> | null;
}

function queueLevelModal(
  params: ObjectivePhaseParams,
  context: SequenceContext,
  onOpened: () => void,
  timerRef: MapReturnTimer,
): () => void {
  const toLevel = context.toLevelNumber ?? 0;
  return requestOverlaySlot('levelModal', (release) => {
    timerRef.current = context.buildSkipped
      ? executeObjectivePhase(
          params,
          toLevel,
          onOpened,
          SEQUENCE_DURATIONS.postSkipObjectiveDelayMs,
        )
      : executeObjectivePhase(params, toLevel, onOpened);
    if (timerRef.current === null) release();
  });
}

function awaitEndGameDiscovery(context: SequenceContext, thenRun: () => void): () => void {
  let cancelled = false;
  const releaseHold = requestOverlaySlot('discovery', () => undefined);
  void useDiscoveryStore
    .getState()
    .takeNext({
      surface: 'endGame',
      endGameId: context.sequenceId,
      opensNewObjectiveSheet: Boolean(context.openedNewObjective),
    })
    .then((next) => {
      if (cancelled) return;
      if (!next) releaseOverlaySlot('discovery');
      thenRun();
    });
  return () => {
    cancelled = true;
    releaseHold();
  };
}

/**
 * Back on the map after "Next": shop unlock tour or end-game discovery runs first while
 * levelModal waits in overlaySlot, then levelModal opens once all side actions close.
 */
function maybeTriggerChapter1Reminder(context: SequenceContext): void {
  if (context.isVictory && context.fromLevelNumber === 6) {
    useAccountStore.getState().triggerReminder('chapter1');
  }
}

function runShopUnlockSequence(startNext: () => void, cancelAll: () => void): () => void {
  let cancelTour: (() => void) | null = null;
  const cancelSlot = requestOverlaySlot('shopTour', (release) => {
    cancelTour = maybeRunShopUnlockTour(() => {
      release();
      startNext();
    });
  });
  return () => {
    cancelTour?.();
    cancelSlot();
    cancelAll();
  };
}

export function runMapReturnSequence(
  params: ObjectivePhaseParams,
  context: SequenceContext,
  onOpened: () => void,
  timerRef: MapReturnTimer,
): () => void {
  const toLevel = context.toLevelNumber ?? 0;
  let cancelModal: (() => void) | null = null;
  let cancelDiscovery: (() => void) | null = null;
  const openModal = () => {
    maybeTriggerChapter1Reminder(context);
    cancelModal = queueLevelModal(params, context, onOpened, timerRef);
  };
  const startNext = () => {
    if (isFeatureEnabled('discovery') && context.sequenceId) {
      cancelDiscovery = awaitEndGameDiscovery(context, openModal);
      return;
    }
    openModal();
  };
  const cancelAll = () => {
    cancelDiscovery?.();
    cancelModal?.();
  };

  if (context.isVictory && toLevel === SHOP_UNLOCK_LEVEL) {
    return runShopUnlockSequence(startNext, cancelAll);
  }
  startNext();
  return cancelAll;
}
