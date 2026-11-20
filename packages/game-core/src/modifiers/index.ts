export {
  getGoldDots,
  squareContainsGoldDot,
  computeSquareScore,
  computeCapturedGold,
} from './gold.js';

export {
  getIceDots,
  findClosestIceDot,
  scoreIceDotForPlayer,
  chooseIceDotToThaw,
  thawIceDot,
} from './ice.js';
export type { ChooseThawParams } from './ice.js';

export {
  getTideModifier,
  getMaxTideLevel,
  getCrownDots,
  computeTideStatus,
  extinguishCrown,
  isDotSubmerged,
} from './tide.js';
export type { SubmergedPlayerDot, TideStatus } from './tide.js';

export { getNeutralDots, isNeutralDot } from './neutral.js';

export {
  getActiveGoldDots,
  resolveInitialGoldDots,
  updateGoldDotsAtTurn,
  computeLevelPhase,
} from './phasedModifiers.js';
