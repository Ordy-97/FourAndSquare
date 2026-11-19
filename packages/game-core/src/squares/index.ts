export type { Square, DetectSquaresOptions } from './types.js';
export type { VisualAid } from './visualAids.js';

export {
  makeSquareKey,
  createSquareCorners,
  createSquare,
  squareContainsCorner,
  isPointInSquare,
} from './squareUtils.js';

export { detectNewSquares } from './detection.js';
export { getVisualAids } from './visualAids.js';
export { computeCellOwnership } from './ownership.js';
export type { CellOwner, CellOwnershipGrid, CellOwnershipInput } from './ownership.js';
