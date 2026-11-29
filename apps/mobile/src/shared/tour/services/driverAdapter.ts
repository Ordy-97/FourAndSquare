import { driver } from 'driver.js';
import type { Config, DriveStep } from 'driver.js';
import i18next from 'i18next';
import type { TourDefinition, TourStepConfig } from '../model/types.js';

export interface TourDriverCallbacks {
  readonly onStepComplete?: (stepId: string) => void;
  readonly onTourComplete?: () => void;
  readonly onTourSkipped?: () => void;
}

function mapStep(step: TourStepConfig): DriveStep {
  const side = step.side === 'auto' ? undefined : step.side;
  return {
    element: step.targetSelector,
    popover: {
      title: i18next.t(step.titleKey),
      description: i18next.t(step.descriptionKey),
      side,
      align: step.align ?? 'center',
      progressText: step.progressText,
      showProgress: step.progressText !== undefined,
    },
    skipMissingElement: true,
  };
}

function createFinalizeHandlers(callbacks: TourDriverCallbacks) {
  let finalized = false;
  return {
    complete: () => {
      if (finalized) return;
      finalized = true;
      callbacks.onTourComplete?.();
    },
    skip: () => {
      if (finalized) return;
      finalized = true;
      callbacks.onTourSkipped?.();
    },
  };
}

function buildDriverConfig(tour: TourDefinition, callbacks: TourDriverCallbacks): Config {
  const finalize = createFinalizeHandlers(callbacks);
  return {
    animate: true,
    smoothScroll: true,
    allowClose: tour.allowClose ?? true,
    skipMissingElement: true,
    stagePadding: 8,
    stageRadius: 10,
    showProgress: tour.showProgress ?? tour.steps.length > 1,
    progressText: i18next.t('tour.progress'),
    nextBtnText: i18next.t('tour.buttons.next'),
    prevBtnText: i18next.t('tour.buttons.prev'),
    doneBtnText: i18next.t('tour.buttons.done'),
    closeBtnLabel: i18next.t('tour.buttons.skip'),
    steps: tour.steps.map(mapStep),
    onHighlightStarted: (_el, _step, opts) => {
      const stepDef = tour.steps[opts.index ?? 0];
      if (stepDef && callbacks.onStepComplete) {
        callbacks.onStepComplete(stepDef.id);
      }
    },
    onNextClick: (_el, _step, opts) => {
      if (!opts.driver.hasNextStep()) {
        finalize.complete();
        opts.driver.destroy();
      } else {
        opts.driver.moveNext();
      }
    },
    onCloseClick: (_el, _step, opts) => {
      finalize.skip();
      opts.driver.destroy();
    },
    onDestroyed: (_el, _step, opts) => {
      if (opts?.reason === 'done') finalize.complete();
      else finalize.skip();
    },
  };
}

export function createTourDriver(tour: TourDefinition, callbacks: TourDriverCallbacks = {}) {
  const config = buildDriverConfig(tour, callbacks);
  return driver(config);
}
