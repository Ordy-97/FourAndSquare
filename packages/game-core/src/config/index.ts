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
} from './constants.js';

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
} from './levelConfig.js';
export type {
  LevelConfig,
  LevelConfigInput,
  PrePlacedDot,
  StarMetric,
  StarCriteria,
  AiStyle,
} from './levelConfig.js';
