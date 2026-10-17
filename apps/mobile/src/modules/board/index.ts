export {
  calculateLayout,
  pointToPixel,
  pixelToNearestPoint,
  resolveTolerance,
} from './geometry/index.js';
export type { BoardLayout, PixelPoint } from './geometry/index.js';

export { drawGrid, drawSquares, drawAids, drawDots, renderBoard } from './draw/index.js';
export type { BoardPalette, RenderBoardParams } from './draw/index.js';

export { useBoardPalette, buildBoardPalette } from './hooks/index.js';

export { BoardCanvas } from './components/index.js';
export type { BoardCanvasProps } from './components/index.js';

export { BoardPlaygroundScreen } from './dev/index.js';
