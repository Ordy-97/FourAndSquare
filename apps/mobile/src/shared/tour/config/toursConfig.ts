import type { TourDefinition, TourStepConfig } from '../model/types.js';

export const LEVEL1_ONBOARDING_TOUR_ID = 'level1-onboarding-v1';
export const LEVEL1_STEP1_TOUR_ID = 'level1-reminder-v1';
export const LEVEL1_STEP2_TOUR_ID = 'level1-aids-v1';
export const LEVEL1_STEP3_TOUR_ID = 'level1-hint-v1';
export const SHOP_UNLOCK_TOUR_ID = 'shop-unlock-v1';

export const LEVEL1_STEP_REMINDER: TourStepConfig = {
  id: 'step-1',
  targetSelector: '[data-tour="step-1"]',
  titleKey: 'tour.level1.reminder.title',
  descriptionKey: 'tour.level1.reminder.description',
  side: 'bottom',
  align: 'center',
  stagePadding: 6,
  stageRadius: 10,
  progressText: '1 sur 3',
};

export const LEVEL1_STEP_AIDS: TourStepConfig = {
  id: 'step-2',
  targetSelector: '[data-tour="step-2"]',
  titleKey: 'tour.level1.aids.title',
  descriptionKey: 'tour.level1.aids.description',
  side: 'top',
  align: 'center',
  stagePadding: 8,
  stageRadius: 12,
  progressText: '2 sur 3',
};

export const LEVEL1_STEP_HINT: TourStepConfig = {
  id: 'step-3',
  targetSelector: '[data-tour="step-3"]',
  titleKey: 'tour.level1.hint.title',
  descriptionKey: 'tour.level1.hint.description',
  side: 'top',
  align: 'center',
  stagePadding: 8,
  stageRadius: 24,
  progressText: '3 sur 3',
};

export const SHOP_UNLOCK_STEP: TourStepConfig = {
  id: 'shop-unlock-step',
  targetSelector: '[data-tour="shop-unlock-tab"]',
  titleKey: 'tour.shopUnlock.title',
  descriptionKey: 'tour.shopUnlock.description',
  side: 'top',
  align: 'end',
  stagePadding: 8,
  stageRadius: 12,
};

/**
 * HOW TO ADD A NEW TOUR:
 * 1. Define a unique ID: e.g. export const MY_NEW_TOUR_ID = 'feature-xyz-v1';
 * 2. Define steps with data-tour attributes: targetSelector: '[data-tour="my-target"]';
 * 3. Add localization keys in fr/tour.ts and en/tour.ts;
 * 4. Register the TourDefinition in TOURS_REGISTRY below;
 * 5. In your component/page, call: useProductTour(MY_NEW_TOUR_ID, { autoStart: true });
 */
export const TOURS_REGISTRY: Record<string, TourDefinition> = {
  [LEVEL1_ONBOARDING_TOUR_ID]: {
    id: LEVEL1_ONBOARDING_TOUR_ID,
    steps: [LEVEL1_STEP_REMINDER, LEVEL1_STEP_AIDS, LEVEL1_STEP_HINT],
    showProgress: true,
    allowClose: true,
  },
  [LEVEL1_STEP1_TOUR_ID]: {
    id: LEVEL1_STEP1_TOUR_ID,
    steps: [LEVEL1_STEP_REMINDER],
    showProgress: true,
    allowClose: true,
  },
  [LEVEL1_STEP2_TOUR_ID]: {
    id: LEVEL1_STEP2_TOUR_ID,
    steps: [LEVEL1_STEP_AIDS],
    showProgress: true,
    allowClose: true,
  },
  [LEVEL1_STEP3_TOUR_ID]: {
    id: LEVEL1_STEP3_TOUR_ID,
    steps: [LEVEL1_STEP_HINT],
    showProgress: true,
    allowClose: true,
  },
  [SHOP_UNLOCK_TOUR_ID]: {
    id: SHOP_UNLOCK_TOUR_ID,
    steps: [SHOP_UNLOCK_STEP],
    showProgress: false,
    allowClose: true,
  },
};

export function getTourConfig(tourId: string): TourDefinition | undefined {
  return TOURS_REGISTRY[tourId];
}
