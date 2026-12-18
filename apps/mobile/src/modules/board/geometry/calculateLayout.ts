import {
  DEFAULT_MARGIN_RATIO,
  MARGIN_CLEARANCE_PX,
  MIN_RECTANGULAR_STEP_PX,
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

function computeRectangularStepAndMargin(
  width: number,
  height: number,
  rows: number,
  cols: number,
): StepAndMargin {
  if (width <= 0 || height <= 0) return { cellSize: 0, margin: 0 };
  const stepFromW = width / (cols + 2 * DEFAULT_MARGIN_RATIO);
  const stepFromH = height / (rows + 2 * DEFAULT_MARGIN_RATIO);
  const cellSize = Math.max(Math.min(stepFromW, stepFromH), MIN_RECTANGULAR_STEP_PX);
  return { cellSize, margin: cellSize * DEFAULT_MARGIN_RATIO };
}

export function calculateLayout(
  width: number,
  height: number,
  nbRow: number,
  nbCol: number,
): BoardLayout {
  const safeW = Math.max(0, width);
  const safeH = Math.max(0, height);
  const side = Math.min(safeW, safeH);
  const cols = Math.max(nbCol - 1, 1);
  const rows = Math.max(nbRow - 1, 1);
  const isRectangular = nbRow !== nbCol;

  const { cellSize, margin } = isRectangular
    ? computeRectangularStepAndMargin(safeW, safeH, rows, cols)
    : computeStepAndMargin(side, Math.max(cols, rows), Math.max(nbCol, nbRow));

  const refSide = isRectangular ? safeW : side;
  const dotCellSize = computeStepAndMargin(
    refSide,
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
