import type { Grid, PlayerId, Point } from '../../grid/index.js';
import { createPoint } from '../../grid/index.js';
import { createTiltedSquareCorners, makeTiltedSquareKey } from '../../squares/index.js';
import type { ScannedSquare, ScanSquaresOptions } from './squareScanner.js';

export interface ScanTiltedParams {
  readonly grid: Grid;
  readonly player: PlayerId;
  readonly existingKeys: Set<string>;
  readonly scanCornersFn: (
    grid: Grid,
    corners: readonly [Point, Point, Point, Point],
    player: PlayerId,
  ) => { owned: Point[]; opponent: Point[]; empty: Point[]; inactive: Point[] };
  readonly options?: ScanSquaresOptions;
}

interface ScanRowColParams {
  readonly r: number;
  readonly c: number;
  readonly dr: number;
  readonly dc: number;
}

function processTiltedCandidate(
  ctx: ScanTiltedParams,
  pos: ScanRowColParams,
  results: ScannedSquare[],
): void {
  const c0 = createPoint(pos.r, pos.c);
  const key = makeTiltedSquareKey(c0, pos.dr, pos.dc);
  if (ctx.existingKeys.has(key)) return;
  const corners = createTiltedSquareCorners(c0, pos.dr, pos.dc);
  const hit = ctx.options?.pointToHit;
  if (hit && !corners.some((p) => p.row === hit.row && p.col === hit.col)) return;
  const { owned, opponent, empty, inactive } = ctx.scanCornersFn(ctx.grid, corners, ctx.player);
  results.push({
    key,
    size: Math.round(Math.hypot(pos.dr, pos.dc)),
    topLeft: c0,
    corners,
    ownedCorners: owned,
    opponentCorners: opponent,
    emptyCorners: empty,
    inactiveCorners: inactive,
    containsGold: false,
  });
}

export function scanTiltedSquares(params: ScanTiltedParams): readonly ScannedSquare[] {
  const results: ScannedSquare[] = [];
  const maxDim = Math.max(params.grid.nbRow, params.grid.nbCol);

  for (let dr = 1; dr < maxDim; dr += 1) {
    for (let dc = 1; dc < maxDim; dc += 1) {
      if (dr + dc >= maxDim) continue;
      for (let r = 0; r + dr + dc < params.grid.nbRow; r += 1) {
        for (let c = dr; c + dc < params.grid.nbCol; c += 1) {
          processTiltedCandidate(params, { r, c, dr, dc }, results);
        }
      }
    }
  }

  return results;
}
