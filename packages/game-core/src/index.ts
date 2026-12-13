export {
  FAT_SQUARES_TO_WIN,
  STAR_RATING_ZERO,
  STAR_RATING_ONE,
  STAR_RATING_TWO,
  STAR_RATING_THREE,
  TODO_SPEC_POINT_TO_HIT,
  TODO_SPEC_MOTIF_SIM_MIN_RATE,
  MOTIF_IDS,
  motifIdSchema,
  MOTIF_TIER_THRESHOLDS,
  STAR_CHALLENGE_KINDS,
  starChallengeKindSchema,
  starChallengeSchema,
  starSlotsSchema,
  pointSchema,
  prePlacedDotSchema,
  parseLevelConfig,
  levelConfigSchema,
  starMetricSchema,
  starCriteriaSchema,
  aiStyleSchema,
  boardModifierSchema,
  bonusPolicySchema,
  customObjectiveSchema,
  BONUS_IDS,
  bonusIdSchema,
} from './config/index.js';
export type {
  GameMode,
  VictoryCondition,
  LevelConfig,
  LevelConfigInput,
  PrePlacedDot,
  StarMetric,
  StarCriteria,
  AiStyle,
  BoardModifier,
  BonusPolicy,
  BonusId,
  CustomObjective,
  MotifId,
  StarChallengeKind,
  StarChallenge,
  StarSlotsConfig,
} from './config/index.js';
export * from './grid/index.js';
export {
  makeSquareKey,
  makeTiltedSquareKey,
  createSquare,
  createTiltedSquare,
  createSquareCorners,
  createTiltedSquareCorners,
  squareContainsCorner,
  isPointInSquare,
  detectNewSquares,
  detectTiltedSquares,
  isTiltedAllowed,
  isSquareMatchingShape,
  getVisualAids,
  computeCellOwnership,
} from './squares/index.js';
export type {
  Square,
  VisualAid,
  CellOwner,
  CellOwnershipGrid,
  DetectSquaresOptions,
} from './squares/index.js';
export {
  getGoldDots,
  squareContainsGoldDot,
  computeSquareScore,
  computeCapturedGold,
  getIceDots,
  findClosestIceDot,
  scoreIceDotForPlayer,
  chooseIceDotToThaw,
  thawIceDot,
  getNeutralDots,
  isNeutralDot,
  computeTideStatus,
  getActiveGoldDots,
  resolveInitialGoldDots,
  updateGoldDotsAtTurn,
  computeLevelPhase,
} from './modifiers/index.js';
export type { ChooseThawParams } from './modifiers/index.js';
export * from './endgame/index.js';
export {
  createGame,
  legalMoves,
  applyMove,
  applyThaw,
  skipTurn,
  computeExtraTurn,
} from './turn/index.js';
export type { GameState, MoveResult, ApplyMoveOptions } from './turn/index.js';
export * from './bonuses/index.js';
export * from './stars/index.js';
export * from './motifs/index.js';
export * from './economy/index.js';
export {
  createAi,
  chooseMove,
  applyAiStyle,
  resolveAiProfile,
  AI_PROFILES,
  AI_PROFILE_KEYS,
  computeAdaptiveTuning,
} from './ai/index.js';
export { shouldAiPrioritizeGold, pickGoldCandidate } from './ai/goldAi.js';
export type {
  AiInstance,
  AiProfile,
  AiProfileKey,
  ChooseMoveOptions,
  ConstructionStrategy,
  AdaptiveTuning,
} from './ai/index.js';
export * from './hint/index.js';
export * from './tactics/index.js';
export {
  solvePuzzle,
  validatePuzzle,
  solveGreedy,
  findOptimalSolutions,
} from './tools/solver/index.js';
export type { PuzzleSolverResult, PuzzleValidationResult } from './tools/solver/index.js';
export { validateLevel, computeMinPointsForSquares } from './tools/validator/index.js';
export type {
  LevelValidationIssue,
  LevelValidationResult,
  TutorialStepMetadata,
  ValidationRule,
} from './tools/validator/index.js';
export { searchPerceptionPuzzle } from './tools/puzzleSearch/index.js';
export type { PerceptionPuzzleResult } from './tools/puzzleSearch/index.js';
export * from './tools/daily/index.js';
export * from './arena/index.js';
export type { RandomPort, ClockPort } from './types.js';
