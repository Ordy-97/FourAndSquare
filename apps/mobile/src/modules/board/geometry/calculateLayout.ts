import {
  DEFAULT_MARGIN_RATIO,
  MARGIN_CLEARANCE_PX,
  MIN_STEP_8X8,
  MIN_STEP_9X9,
  REFERENCE_GRID_INTERVALS,
  REFERENCE_GRID_SIZE,
  getPlayerDotRadius,
} from '../config/index.js';
import type { BoardLayout } from './types.js';

interface StepAndMargin {
  readonly cellSize: number;
  readonly margin: number;
}

function resolveMinStep(n: number): number {
  if (n === 8) return MIN_STEP_8X8;
  if (n === 9) return MIN_STEP_9X9;
  return 0;
}

function computeStepAndMargin(side: number, intervals: number, n: number): StepAndMargin {
  const defaultStep = side / (intervals + 2 * DEFAULT_MARGIN_RATIO);
  const defaultMargin = defaultStep * DEFAULT_MARGIN_RATIO;
  const minStep = resolveMinStep(n);

  if (minStep <= 0 || defaultStep >= minStep) {
    return { cellSize: defaultStep, margin: defaultMargin };
  }

  const minAllowedMargin = getPlayerDotRadius(minStep) + MARGIN_CLEARANCE_PX;
  const targetMargin = (side - intervals * minStep) / 2;
  if (targetMargin >= minAllowedMargin) {
    return { cellSize: minStep, margin: targetMargin };
  }

  const fallbackStep = Math.max(0, (side - 2 * minAllowedMargin) / intervals);
  return { cellSize: fallbackStep, margin: minAllowedMargin };
}

export function calculateLayout(
  width: number,
  height: number,
  nbRow: number,
  nbCol: number,
): BoardLayout {
  const side = Math.max(0, Math.min(width, height));
  const cols = Math.max(nbCol - 1, 1);
  const rows = Math.max(nbRow - 1, 1);
  const intervals = Math.max(cols, rows);
  const n = Math.max(nbCol, nbRow);

  const { cellSize, margin } = computeStepAndMargin(side, intervals, n);
  const dotCellSize = computeStepAndMargin(
    side,
    REFERENCE_GRID_INTERVALS,
    REFERENCE_GRID_SIZE,
  ).cellSize;
  const gridWidth = cellSize * cols;
  const gridHeight = cellSize * rows;

  return {
    width: Math.round(gridWidth + 2 * margin),
    height: Math.round(gridHeight + 2 * margin),
    nbRow,
    nbCol,
    cellSize,
    dotCellSize,
    gridWidth,
    gridHeight,
    originX: margin,
    originY: margin,
  };
}
