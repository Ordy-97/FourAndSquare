export type { Square, DetectSquaresOptions } from './types.js';
export type { VisualAid } from './visualAids.js';

export {
  makeSquareKey,
  makeTiltedSquareKey,
  createSquareCorners,
  createTiltedSquareCorners,
  createSquare,
  createTiltedSquare,
  squareContainsCorner,
  isPointInSquare,
} from './squareUtils.js';

export {
  detectNewSquares,
  areCornersCompleted,
  isTiltedAllowed,
  isSquareMatchingShape,
} from './detection.js';
export { detectTiltedSquares } from './detectionTilted.js';
export { getVisualAids } from './visualAids.js';
export { computeCellOwnership } from './ownership.js';
export type { CellOwner, CellOwnershipGrid, CellOwnershipInput } from './ownership.js';
