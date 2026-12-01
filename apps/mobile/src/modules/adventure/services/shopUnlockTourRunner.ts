import type { Driver } from 'driver.js';
import { recordSessionPrompt } from '../../../shared/lib/sessionPromptArbiter.js';
import {
  SHOP_UNLOCK_STEP,
  SHOP_UNLOCK_TOUR_ID,
  createTourDriver,
  getTourConfig,
  isTourDone,
  loadTourData,
  markStepCompleted,
  markTourCompleted,
  markTourSkipped,
} from '../../../shared/tour/index.js';

function startShopTourDriver(proceed: () => void, isCancelled: () => boolean): Driver | null {
  const tour = getTourConfig(SHOP_UNLOCK_TOUR_ID);
  if (!tour) {
    proceed();
    return null;
  }
  const target = document.querySelector(SHOP_UNLOCK_STEP.targetSelector);
  if (!target) {
    proceed();
    return null;
  }

  let settled = false;
  const settle = (skipped: boolean) => {
    if (settled || isCancelled()) return;
    settled = true;
    if (skipped) void markTourSkipped(SHOP_UNLOCK_TOUR_ID);
    else void markTourCompleted(SHOP_UNLOCK_TOUR_ID);
    proceed();
  };

  const driverInstance = createTourDriver(tour, {
    onStepComplete: (stepId) => void markStepCompleted(SHOP_UNLOCK_TOUR_ID, stepId),
    onTourComplete: () => settle(false),
    onTourSkipped: () => settle(true),
  });
  recordSessionPrompt('shopTour');
  driverInstance.drive(0);
  return driverInstance;
}

export function maybeRunShopUnlockTour(proceed: () => void): () => void {
  let cancelled = false;
  let activeDriver: Driver | null = null;

  void loadTourData().then(() => {
    if (cancelled) return;
    if (isTourDone(SHOP_UNLOCK_TOUR_ID)) {
      proceed();
      return;
    }
    activeDriver = startShopTourDriver(proceed, () => cancelled);
  });

  return () => {
    cancelled = true;
    activeDriver?.destroy();
    activeDriver = null;
  };
}
