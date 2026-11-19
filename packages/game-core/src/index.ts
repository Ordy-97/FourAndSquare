import type { GameState } from './turn/index.js';
import type { GameEndResult } from './endgame/index.js';
import { evaluateGameOver } from './endgame/index.js';

export {
  FAT_SQUARES_TO_WIN,
  STAR_RATING_ZERO,
  STAR_RATING_ONE,
  STAR_RATING_TWO,
  STAR_RATING_THREE,
  TODO_SPEC_POINT_TO_HIT,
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
} from './config/index.js';

export {
  createPoint,
  pointsEqual,
  pointToKey,
  isPointInBounds,
  createGrid,
  getCell,
  setCell,
  isCellFree,
} from './grid/index.js';
export type { PlayerId, Point, CellState, Grid } from './grid/index.js';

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
} from './modifiers/index.js';
export type { ChooseThawParams } from './modifiers/index.js';

export {
  hasPotentialSquares,
  canAnyPlayerFormSquare,
  isGridFull,
  evaluateGameOver,
} from './endgame/index.js';
export type { GameEndReason, GameEndResult, EvaluateGameOverParams } from './endgame/index.js';

export {
  createGame,
  legalMoves,
  applyMove,
  applyThaw,
  skipTurn,
  computeExtraTurn,
} from './turn/index.js';
export type { GameState, MoveResult, ApplyMoveOptions } from './turn/index.js';

export {
  initBonusSession,
  validateBonusPreconditions,
  isLockTargetValid,
  executeBonus,
} from './bonuses/index.js';
export type {
  BonusSlotState,
  BonusSessionState,
  BonusRejectionReason,
  BonusCommandResult,
  BonusExecuteOptions,
} from './bonuses/index.js';

export { computeStars } from './stars/index.js';
export type { StarComputationContext } from './stars/index.js';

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

export { getHint } from './hint/index.js';
export type { HintIntent, HintResult } from './hint/index.js';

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
  ValidationRule,
} from './tools/validator/index.js';

export { searchPerceptionPuzzle } from './tools/puzzleSearch/index.js';
export type { PerceptionPuzzleResult } from './tools/puzzleSearch/index.js';

export type { RandomPort, ClockPort } from './types.js';

export function getResult(state: GameState, elapsedMs?: number): GameEndResult | null {
  if (elapsedMs !== undefined && !state.endResult.isGameOver) {
    const end = evaluateGameOver({
      grid: state.grid,
      scores: state.scores,
      movesCount: state.movesCount,
      completedSquares: state.completedSquares,
      config: state.config,
      elapsedMs,
    });
    return end.isGameOver ? end : null;
  }
  return state.endResult.isGameOver ? state.endResult : null;
}
