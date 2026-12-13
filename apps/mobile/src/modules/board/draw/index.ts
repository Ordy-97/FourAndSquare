export type { BoardPalette } from './types.js';
export { drawGrid } from './drawGrid.js';
export { drawCellFills } from './drawCellFills.js';
export { drawSquares } from './drawSquares.js';
export { drawAids } from './drawAids.js';
export { drawDots } from './drawDots.js';
export { drawLastAiMove, type DrawLastAiMoveOptions } from './drawLastAiMove.js';
export {
  drawHintRing,
  drawHintSquare,
  drawPulsingRings,
  type DrawHintRingOptions,
} from './drawHintRing.js';
export { drawComboIndicator, type DrawComboIndicatorOptions } from './drawComboIndicator.js';
export { drawSquareSizeIndicator, type DrawSquareSizeOptions } from './drawSquareSizeIndicator.js';
export { drawGoldSquareIndicator, type DrawGoldSquareOptions } from './drawGoldSquareIndicator.js';
export {
  drawReactionIndicator,
  type DrawReactionIndicatorOptions,
} from './drawReactionIndicator.js';
export {
  drawTacticalIndicator,
  resolveTacticalLabelText,
  type DrawTacticalIndicatorOptions,
} from './drawTacticalIndicator.js';
export { drawWinnerIllumination, type DrawIlluminationOptions } from './drawWinnerIllumination.js';
export { renderBoard } from './renderBoard.js';
export type { BoardIllumination, RenderBoardParams } from './renderBoard.js';
