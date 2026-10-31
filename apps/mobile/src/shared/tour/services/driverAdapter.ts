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

function buildDriverConfig(tour: TourDefinition, callbacks: TourDriverCallbacks): Config {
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
      const idx = opts.index ?? 0;
      const stepDef = tour.steps[idx];
      if (stepDef && callbacks.onStepComplete) {
        callbacks.onStepComplete(stepDef.id);
      }
    },
    onCloseClick: (_el, _step, opts) => {
      callbacks.onTourSkipped?.();
      opts.driver.destroy();
    },
    onDestroyed: (_el, _step, opts) => {
      if (opts?.reason === 'done') {
        callbacks.onTourComplete?.();
      } else {
        callbacks.onTourSkipped?.();
      }
    },
  };
}

export function createTourDriver(tour: TourDefinition, callbacks: TourDriverCallbacks = {}) {
  const config = buildDriverConfig(tour, callbacks);
  return driver(config);
}
