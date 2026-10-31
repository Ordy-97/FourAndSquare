import './styles/tour.scss';

export type {
  PopoverAlign,
  PopoverSide,
  StartTourOptions,
  TourDefinition,
  TourStepConfig,
  TourStorageData,
  UseProductTourOptions,
  UseProductTourResult,
} from './model/types.js';

export {
  LEVEL1_ONBOARDING_TOUR_ID,
  LEVEL1_STEP1_TOUR_ID,
  LEVEL1_STEP2_TOUR_ID,
  LEVEL1_STEP3_TOUR_ID,
  LEVEL1_STEP_AIDS,
  LEVEL1_STEP_HINT,
  LEVEL1_STEP_REMINDER,
  TOURS_REGISTRY,
  getTourConfig,
} from './config/toursConfig.js';

export { useProductTour } from './hooks/useProductTour.js';

export {
  TOUR_SCHEMA_VERSION,
  TOUR_STORAGE_KEY,
  getTourStorage,
  isStepDone,
  isTourDone,
  loadTourData,
  markStepCompleted,
  markTourCompleted,
  markTourSkipped,
  resetTourStorage,
  setTourStoragePort,
} from './storage/tourStorage.js';
