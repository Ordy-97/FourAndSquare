import { z } from 'zod';
import {
  MAX_GRID_COLS,
  MAX_GRID_ROWS,
  MIN_SQUARE_SIZE,
  TODO_SPEC_TILTED_SQUARE_SIZES,
} from './constants.js';

export interface SquareSizesConfig {
  readonly min?: number;
  readonly max?: number;
  readonly points?: Readonly<Record<number, number>>;
}

export const squareSizesSchema = z
  .object({
    min: z.number().int().min(MIN_SQUARE_SIZE).optional(),
    max: z.number().int().min(MIN_SQUARE_SIZE).optional(),
    points: z.record(z.string().regex(/^\d+$/), z.number().int().positive()).optional(),
  })
  .refine((v) => v.min === undefined || v.max === undefined || v.min <= v.max, {
    message: 'squareSizes.min must be <= squareSizes.max',
    path: ['min'],
  });

export function isSquareSizeAllowed(size: number, squareSizes?: SquareSizesConfig): boolean {
  if (!squareSizes) return true;
  if (squareSizes.min !== undefined && size < squareSizes.min) return false;
  if (squareSizes.max !== undefined && size > squareSizes.max) return false;
  return true;
}

export function getSquareBasePoints(size: number, squareSizes?: SquareSizesConfig): number {
  const custom = squareSizes?.points?.[size];
  return custom !== undefined && custom > 0 ? custom : 1;
}

export function isSquareCounted(square: { readonly counted?: boolean }): boolean {
  return square.counted !== false;
}

export function filterCountedSquares<T extends { readonly counted?: boolean }>(
  squares: readonly T[],
): readonly T[] {
  return squares.filter(isSquareCounted);
}

export function isValidSquareSizesForGrid(
  nbRow: number,
  nbCol: number,
  squareSizes?: SquareSizesConfig,
): boolean {
  if (!squareSizes) return true;
  const maxPossible = Math.min(nbRow, nbCol) - 1;
  if (squareSizes.min !== undefined && squareSizes.min > maxPossible) return false;
  if (squareSizes.max !== undefined && squareSizes.max < MIN_SQUARE_SIZE) return false;
  return true;
}

interface GridConstraintsInput {
  readonly nbRow: number;
  readonly nbCol: number;
  readonly squareSizes?: SquareSizesConfig;
  readonly allowTilted?: boolean;
  readonly shape?: { readonly shape: string };
  readonly objective?: { readonly type: string; readonly shape?: string };
}

function checkTiltedWithSizes(cfg: GridConstraintsInput, ctx: z.RefinementCtx): void {
  if (!cfg.squareSizes) return;
  const tiltedShape =
    cfg.shape?.shape === 'tilted' ||
    (cfg.objective?.type === 'shape' && cfg.objective.shape === 'tilted');
  if (!cfg.allowTilted && !tiltedShape) return;
  ctx.addIssue({
    code: z.ZodIssueCode.custom,
    message: `${TODO_SPEC_TILTED_SQUARE_SIZES}: squareSizes cannot be combined with tilted squares`,
    path: ['squareSizes'],
  });
}

export function validateGridShapeAndSizes(cfg: GridConstraintsInput, ctx: z.RefinementCtx): void {
  if (cfg.nbRow > MAX_GRID_ROWS) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `nbRow must be <= ${MAX_GRID_ROWS}`,
      path: ['nbRow'],
    });
  }
  if (cfg.nbCol > MAX_GRID_COLS) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `nbCol must be <= ${MAX_GRID_COLS}`,
      path: ['nbCol'],
    });
  }
  if (cfg.nbRow < cfg.nbCol) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Rectangular grids must satisfy nbRow >= nbCol',
      path: ['nbRow'],
    });
  }
  if (!isValidSquareSizesForGrid(cfg.nbRow, cfg.nbCol, cfg.squareSizes)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'squareSizes.min exceeds largest possible square on grid',
      path: ['squareSizes', 'min'],
    });
  }
  checkTiltedWithSizes(cfg, ctx);
}
