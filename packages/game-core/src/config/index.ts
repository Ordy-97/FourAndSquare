export {
  FAT_SQUARES_TO_WIN,
  MAX_IA_LEVEL,
  MIN_IA_LEVEL,
  MIN_SQUARE_SIZE,
  STAR_RATING_ZERO,
  STAR_RATING_ONE,
  STAR_RATING_TWO,
  STAR_RATING_THREE,
  TODO_SPEC_POINT_TO_HIT,
  TODO_SPEC_MOTIF_SIM_MIN_RATE,
} from './constants.js';
export {
  MOTIF_IDS,
  motifIdSchema,
  MOTIF_TIER_THRESHOLDS,
  STAR_CHALLENGE_KINDS,
  starChallengeKindSchema,
  starChallengeSchema,
  starSlotsSchema,
} from './motifs.js';
export type { MotifId, StarChallengeKind, StarChallenge, StarSlotsConfig } from './motifs.js';

export { GAME_MODES, gameModeSchema } from './gameMode.js';
export type { GameMode } from './gameMode.js';

export { VICTORY_CONDITIONS, victoryConditionSchema } from './victoryCondition.js';
export type { VictoryCondition } from './victoryCondition.js';

export {
  pointSchema,
  prePlacedDotSchema,
  levelConfigSchema,
  parseLevelConfig,
  starMetricSchema,
  starCriteriaSchema,
  aiStyleSchema,
  boardModifierSchema,
  bonusPolicySchema,
  customObjectiveSchema,
} from './levelConfig.js';
export type {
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
} from './levelConfig.js';

export {
  goldModifierSchema,
  iceModifierSchema,
  tideModifierSchema,
  neutralModifierSchema,
} from './modifiers.js';
export type { GoldModifier, IceModifier, TideModifier, NeutralModifier } from './modifiers.js';

export { BONUS_IDS, bonusIdSchema } from './bonusPolicy.js';

export {
  captureObjectiveSchema,
  shapeObjectiveSchema,
  doubleSquareObjectiveSchema,
  surviveObjectiveSchema,
} from './objectives.js';
export type {
  CaptureObjective,
  ShapeObjective,
  DoubleSquareObjective,
  SurviveObjective,
} from './objectives.js';
