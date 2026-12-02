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
  ObjectiveShortDescription,
  SequencePhase,
  SequenceContext,
  SequenceState,
  SequenceEvent,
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
  resolveNextActiveLevel,
  isLastLevelCompleted,
  describeObjective,
  describeObjectiveShort,
  buildChapterGradient,
  buildChapterGradientStops,
  applyLevelResult,
  resolveDefeatReason,
  transitionSequence,
  INITIAL_SEQUENCE_STATE,
  interpolateCounter,
  computeFlightPlan,
  computePawnPath,
  interpolatePawnPosition,
} from './services/index.js';
export type {
  LevelRepository,
  AdventureDefeatReason,
  ApplyLevelResultInput,
  ApplyLevelResultOutput,
  PawnPath,
  PawnWaypoint,
  FlightPlan,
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
  getAdventureStats,
  getLevelStats,
  loadAdventureStats,
  recordLevelResult,
  setAdventureStatsStoragePort,
  STATS_STORAGE_KEY,
  STATS_SCHEMA_VERSION,
  adventureStatsSchema,
} from './storage/index.js';
export type { AdventureStats, LevelStats, RecordResultInput } from './storage/index.js';

export {
  useAdventure,
  useCoach,
  useAdventurePlayLoop,
  useResultSequence,
  useResultSequenceDebug,
  useIlluminatePhase,
  useCelebratePhase,
  useScrollToLevel,
  scrollToLevelElement,
} from './hooks/index.js';
export { useResultSequenceStore } from './store/index.js';
export {
  useBonusEquipmentStore,
  isBonusAllowedForLevel,
  getPityBonusForLevel,
  getIntroBonusForLevel,
} from './services/index.js';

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
  LevelModal,
  VictoryModal,
  DefeatModal,
  ComingSoonBanner,
  PortalImprovableLevels,
  AbandonDialog,
  ArenaUnlockDialog,
  ResultDialog,
  ActiveGameBoard,
  InGameBonusBar,
  MapSidebar,
  ObjectiveReminderLine,
  DevStatsScreen,
  FirstLaunchSplashScreen,
} from './components/index.js';
export type {
  LevelModalProps,
  VictoryModalProps,
  DefeatModalProps,
  ComingSoonBannerProps,
} from './components/index.js';
