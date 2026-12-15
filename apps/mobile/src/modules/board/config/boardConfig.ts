export const EMPTY_DOT_RATIO = 0.09;
export const EMPTY_DOT_MIN_RADIUS = 3;
export const EMPTY_DOT_MAX_RADIUS = 7;

export const PLAYER_DOT_RATIO = 0.2;
export const PLAYER_DOT_MIN_RADIUS = 8;
export const PLAYER_DOT_MAX_RADIUS = 18;

export const RING_WIDTH_RATIO = 0.05;
export const RING_WIDTH_MIN = 2;
export const RING_WIDTH_MAX = 4;

export const MIN_STEP_8X8 = 40;
export const MIN_STEP_9X9 = 35;
export const MIN_RECTANGULAR_STEP_PX = 44;

export const MIN_GRID_SIZE_FOR_LAST_AI_MOVE = 4;

export const REFERENCE_GRID_SIZE = 9;
export const REFERENCE_GRID_INTERVALS = 8;

export const DEFAULT_MARGIN_RATIO = 0.35;
export const MARGIN_CLEARANCE_PX = 4;

export const MAX_CELL_FILL_OPACITY = 0.14;
export const CELL_FILL_OPACITY = 0.12;
export const CELL_FILL_OPACITY_PLAYER2 = 0.08;

export const SQUARE_OUTLINE_WIDTH = 1.5;
export const SQUARE_OUTLINE_BASE_OPACITY = 0.55;
export const SQUARE_OUTLINE_DENSE_OPACITY = 0.35;
export const DENSE_SQUARES_THRESHOLD = 8;

export const PLAYER2_INNER_DOT_RADIUS_RATIO = 0.28;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function getEmptyDotRadius(cellSize: number): number {
  return clamp(cellSize * EMPTY_DOT_RATIO, EMPTY_DOT_MIN_RADIUS, EMPTY_DOT_MAX_RADIUS);
}

export function getPlayerDotRadius(cellSize: number): number {
  return clamp(cellSize * PLAYER_DOT_RATIO, PLAYER_DOT_MIN_RADIUS, PLAYER_DOT_MAX_RADIUS);
}

export function getRingLineWidth(cellSize: number): number {
  return clamp(cellSize * RING_WIDTH_RATIO, RING_WIDTH_MIN, RING_WIDTH_MAX);
}
