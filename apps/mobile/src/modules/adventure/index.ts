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
  applyLevelResult,
  resolveDefeatReason,
} from './services/index.js';
export type {
  LevelRepository,
  AdventureDefeatReason,
  ApplyLevelResultInput,
  ApplyLevelResultOutput,
} from './services/index.js';

export {
  getAdventureStorage,
  setAdventureStoragePort,
  getTutorialStorage,
  setTutorialStoragePort,
  loadTutorialData,
  isStepCompleted,
  markStepCompleted,
  isFirstLaunchDone,
  markFirstLaunchDone,
  loadPityData,
  getPityDefenseMalus,
  recordLevelFailure,
  recordLevelVictory,
  setPityStoragePort,
} from './storage/index.js';

export { useAdventure, useCoach, useAdventurePlayLoop } from './hooks/index.js';

export {
  MapScreen,
  AdventurePlayScreen,
  CoachStrip,
  ChapterSection,
  LevelNode,
  ChapterPortal,
  FloatingPlayButton,
  ObjectiveDialog,
  ObjectiveDrawer,
  ObjectiveDialogFooter,
  PortalImprovableLevels,
  AbandonDialog,
  ArenaUnlockDialog,
  ResultDialog,
  ActiveGameBoard,
  MapSidebar,
} from './components/index.js';
