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
export { tourStorageDataSchema } from './model/types.js';

export {
  LEVEL1_ONBOARDING_TOUR_ID,
  LEVEL1_STEP1_TOUR_ID,
  LEVEL1_STEP2_TOUR_ID,
  LEVEL1_STEP3_TOUR_ID,
  LEVEL1_STEP_AIDS,
  LEVEL1_STEP_HINT,
  LEVEL1_STEP_REMINDER,
  SHOP_UNLOCK_STEP,
  SHOP_UNLOCK_TOUR_ID,
  MAP_CARNET_TOUR_ID,
  MAP_DAILY_TOUR_ID,
  MAP_LEAGUE_TOUR_ID,
  MAP_SANCTUARY_TOUR_ID,
  MAP_SHOP_TOUR_ID,
  MAP_WIDGET_TOUR_IDS,
  TOURS_REGISTRY,
  getTourConfig,
} from './config/toursConfig.js';

export { createTourDriver, type TourDriverCallbacks } from './services/driverAdapter.js';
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
