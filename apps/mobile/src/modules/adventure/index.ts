export {
  CHAPTER_2_REQUIRED_STARS,
  CHAPTER_2_COINS_PRICE,
  ADVENTURE_STORAGE_KEY,
  ADVENTURE_SCHEMA_VERSION,
} from './config/index.js';

export {
  adventureLevelSchema,
  chapterSchema,
  chapterUnlockRequirementSchema,
  adventureDataSchema,
} from './model/index.js';
export type {
  AdventureLevel,
  Chapter,
  ChapterUnlockRequirement,
  AdventureData,
  LevelNodePosition,
  ObjectiveArchetype,
  ObjectiveDescription,
} from './model/index.js';

export {
  LocalLevelRepository,
  getLevelRepository,
  setLevelRepository,
  validateChapterJson,
  computeNodePositions,
  isChapterUnlocked,
  isLevelUnlocked,
  getActiveLevel,
  describeObjective,
  buildChapterGradient,
  buildChapterGradientStops,
} from './services/index.js';
export type { LevelRepository } from './services/index.js';

export { getAdventureStorage, setAdventureStoragePort } from './storage/index.js';

export { useAdventure } from './hooks/index.js';

export {
  MapScreen,
  AdventurePlayScreen,
  ChapterSection,
  LevelNode,
  ChapterPortal,
  FloatingPlayButton,
  ObjectiveDialog,
  ObjectiveDrawer,
  MapSidebar,
} from './components/index.js';
