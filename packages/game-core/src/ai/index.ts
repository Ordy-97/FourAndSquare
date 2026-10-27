export { createAi } from './createAi.js';
export { chooseMove } from './chooseMove.js';
export { applyAiStyle } from './styles.js';
export {
  AI_PROFILES,
  AI_PROFILE_BEGINNER,
  AI_PROFILE_BEGINNER_EASY,
  AI_PROFILE_EASY_BEGINNER,
  AI_PROFILE_EASY,
  AI_PROFILE_EASY_MOYEN,
  AI_PROFILE_MOYEN,
  AI_PROFILE_MOYEN_HARD,
  AI_PROFILE_HARD,
  resolveAiProfile,
} from './profiles.js';

export { AI_PROFILE_KEYS } from './types.js';
export { computeAdaptiveTuning, type AdaptiveTuning } from './adaptive.js';
export type {
  AiInstance,
  AiProfile,
  AiProfileKey,
  ChooseMoveOptions,
  ConstructionStrategy,
} from './types.js';
