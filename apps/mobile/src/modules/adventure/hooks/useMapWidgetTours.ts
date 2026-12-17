import { useEffect, useRef } from 'react';
import type { Driver } from 'driver.js';
import {
  hasPromptShownInSession,
  recordSessionPrompt,
} from '../../../shared/lib/sessionPromptArbiter.js';
import {
  MAP_WIDGET_TOUR_IDS,
  createTourDriver,
  getTourConfig,
  isTourDone,
  loadTourData,
  markStepCompleted,
  markTourCompleted,
  markTourSkipped,
} from '../../../shared/tour/index.js';

function findNextReadyWidgetTourId(): string | null {
  if (typeof document === 'undefined') return null;
  for (const tourId of MAP_WIDGET_TOUR_IDS) {
    if (isTourDone(tourId)) continue;
    const def = getTourConfig(tourId);
    const selector = def?.steps[0]?.targetSelector;
    if (!selector) continue;
    const el = document.querySelector(selector);
    if (el && !el.closest('[disabled]') && !el.querySelector('[disabled]')) {
      return tourId;
    }
  }
  return null;
}

function launchMapWidgetTour(tourId: string, isCancelled: () => boolean): Driver | null {
  const def = getTourConfig(tourId);
  if (!def) return null;
  let settled = false;
  const finish = (skipped: boolean) => {
    if (settled || isCancelled()) return;
    settled = true;
    if (skipped) void markTourSkipped(tourId);
    else void markTourCompleted(tourId);
  };
  const driverInstance = createTourDriver(def, {
    onStepComplete: (stepId) => void markStepCompleted(tourId, stepId),
    onTourComplete: () => finish(false),
    onTourSkipped: () => finish(true),
  });
  recordSessionPrompt('mapWidgetTour');
  driverInstance.drive(0);
  return driverInstance;
}

export function useMapWidgetTours(enabled: boolean): void {
  const driverRef = useRef<Driver | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void loadTourData().then(() => {
        if (cancelled || hasPromptShownInSession()) return;
        const nextId = findNextReadyWidgetTourId();
        if (!nextId) return;
        driverRef.current = launchMapWidgetTour(nextId, () => cancelled);
      });
    }, 650);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      driverRef.current?.destroy();
      driverRef.current = null;
    };
  }, [enabled]);
}
