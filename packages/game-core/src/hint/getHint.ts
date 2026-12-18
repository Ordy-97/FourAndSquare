import type { GameState, PlayerId, Point } from '../index.js';
import { legalMoves } from '../turn/index.js';
import {
  findComboMoves,
  findDefenseThreats,
  findForkMoves,
  findWinningMoves,
  scanGridSquares,
  type ScannedSquare,
} from '../ai/priorities/index.js';
import { chooseMove } from '../ai/chooseMove.js';
import { AI_PROFILE_HARD } from '../ai/profiles.js';
import { getActiveGoldDots } from '../modifiers/index.js';
import { isTiltedAllowed } from '../squares/index.js';
import type { HintIntent, HintResult } from './types.js';

function getCenter(nbRow: number, nbCol: number): { r: number; c: number } {
  return { r: (nbRow - 1) / 2, c: (nbCol - 1) / 2 };
}

function getSquareCenterDistSq(sq: ScannedSquare, center: { r: number; c: number }): number {
  const sqCenterR = sq.topLeft.row + sq.size / 2;
  const sqCenterC = sq.topLeft.col + sq.size / 2;
  return (sqCenterR - center.r) ** 2 + (sqCenterC - center.c) ** 2;
}

function pickFreeCorner(corners: readonly Point[], center: { r: number; c: number }): Point | null {
  if (corners.length === 0) return null;
  const sorted = [...corners].sort((a, b) => {
    const distA = (a.row - center.r) ** 2 + (a.col - center.c) ** 2;
    const distB = (b.row - center.r) ** 2 + (b.col - center.c) ** 2;
    if (distA !== distB) return distA - distB;
    if (a.row !== b.row) return a.row - b.row;
    return a.col - b.col;
  });
  return sorted[0] ?? null;
}

function findBestBuildSquare(
  candidates: readonly ScannedSquare[],
  center: { r: number; c: number },
): ScannedSquare | null {
  if (candidates.length === 0) return null;
  const maxOwned = candidates.reduce((max, sq) => Math.max(max, sq.ownedCorners.length), 0);
  const minSize = candidates.reduce((min, sq) => Math.min(min, sq.size), Infinity);

  const bestPool =
    maxOwned === 0
      ? candidates.filter((sq) => sq.size === minSize)
      : candidates.filter((sq) => sq.ownedCorners.length === maxOwned);

  const pool = bestPool.length > 0 ? bestPool : candidates;

  const sorted = [...pool].sort((a, b) => {
    if (a.size !== b.size) return a.size - b.size;
    const distA = getSquareCenterDistSq(a, center);
    const distB = getSquareCenterDistSq(b, center);
    if (distA !== distB) return distA - distB;
    if (a.topLeft.row !== b.topLeft.row) return a.topLeft.row - b.topLeft.row;
    return a.topLeft.col - b.topLeft.col;
  });

  return sorted[0] ?? null;
}

function findBuildHint(state: GameState, scanned: readonly ScannedSquare[]): Point | null {
  const center = getCenter(state.grid.nbRow, state.grid.nbCol);
  const possible = scanned.filter(
    (sq) =>
      sq.opponentCorners.length === 0 &&
      sq.inactiveCorners.length === 0 &&
      sq.emptyCorners.length > 0,
  );
  const bestSq = findBestBuildSquare(possible, center);
  return bestSq ? pickFreeCorner(bestSq.emptyCorners, center) : null;
}

function findBestMoveHint(state: GameState, player: PlayerId): Point | null {
  const tempState = state.activePlayer === player ? state : { ...state, activePlayer: player };
  return chooseMove(tempState, AI_PROFILE_HARD, { next: () => 0 });
}

function findTacticalHint(intent: HintIntent, scanned: readonly ScannedSquare[]): Point | null {
  if (intent === 'complete') return findWinningMoves(scanned, true)[0] ?? null;
  if (intent === 'block') return findDefenseThreats(scanned, false, true)[0] ?? null;
  if (intent === 'fork') return findForkMoves(scanned, false)[0] ?? null;
  return null;
}

function resolveIntentPoint(
  state: GameState,
  player: PlayerId,
  intent: HintIntent,
  scanned: readonly ScannedSquare[],
): Point | null {
  if (intent === 'complete' || intent === 'block' || intent === 'fork') {
    return findTacticalHint(intent, scanned);
  }
  if (intent === 'chain') {
    const target = {
      grid: state.grid,
      player,
      completedSquares: state.completedSquares,
      pointToHit: state.config.pointToHit,
      squareSizes: state.config.squareSizes,
    };
    return findComboMoves(target, scanned)[0] ?? null;
  }
  if (intent === 'best') return findBestMoveHint(state, player);
  if (intent === 'build') return findBuildHint(state, scanned);
  return null;
}

export function getHint(state: GameState, player: PlayerId, intent: HintIntent): HintResult | null {
  if (legalMoves(state).length === 0 || state.endResult.isGameOver) return null;
  const scanned = scanGridSquares(state.grid, player, state.completedSquares, {
    pointToHit: state.config.pointToHit,
    goldDots: getActiveGoldDots(state),
    allowTilted: isTiltedAllowed(state.config),
    squareSizes: state.config.squareSizes,
  });
  const point = resolveIntentPoint(state, player, intent, scanned);
  return point ? { point, reason: intent } : null;
}
