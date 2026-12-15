import { scanGridSquares } from '../ai/priorities/index.js';
import type { PlayerId, Point } from '../grid/index.js';
import { getActiveGoldDots } from '../modifiers/index.js';
import type { Square } from '../squares/index.js';
import { isTiltedAllowed } from '../squares/index.js';
import { isSquareStrictlyInside } from '../tactics/coachHints.js';
import { classifyTacticalMove } from '../tactics/classifyTacticalMove.js';
import type { GameState } from '../turn/types.js';
import type { MotifHistoryStep, MotifTransition } from './types.js';

function isTransition(step: MotifHistoryStep): step is MotifTransition {
  return 'stateBefore' in step && 'move' in step;
}

function findPlayedPoint(before: GameState, after: GameState): Point | null {
  for (let row = 0; row < before.grid.nbRow; row += 1) {
    for (let col = 0; col < before.grid.nbCol; col += 1) {
      const prevCell = before.grid.cells[row]?.[col];
      const nextCell = after.grid.cells[row]?.[col];
      if (prevCell === 'empty' && (nextCell === 'player1' || nextCell === 'player2')) {
        return { row, col };
      }
    }
  }
  return null;
}

export function normalizeHistory(
  history: readonly MotifHistoryStep[],
  finalState: GameState,
): MotifTransition[] {
  const transitions: MotifTransition[] = [];
  for (let i = 0; i < history.length; i += 1) {
    const entry = history[i];
    if (!entry) continue;
    if (isTransition(entry)) {
      transitions.push(entry);
      continue;
    }
    const nextEntry = history[i + 1];
    const nextState = nextEntry
      ? isTransition(nextEntry)
        ? nextEntry.stateBefore
        : nextEntry
      : finalState;
    const move = findPlayedPoint(entry, nextState);
    if (move) transitions.push({ stateBefore: entry, move, stateAfter: nextState });
  }
  return transitions;
}

export function hasNestedOwnSquare(
  closedByPlayer: readonly Square[],
  existingSquares: readonly Square[],
  player: PlayerId,
): boolean {
  const ownExisting = existingSquares.filter(
    (sq) => sq.completedBy === player && sq.counted !== false,
  );
  if (ownExisting.length === 0) return false;
  return closedByPlayer.some((outer) =>
    ownExisting.some((inner) => isSquareStrictlyInside(inner, outer)),
  );
}

export function countBlockedOpponentSquares(
  stateBefore: GameState,
  move: Point,
  localPlayer: PlayerId,
): number {
  const opponent: PlayerId = localPlayer === 'player1' ? 'player2' : 'player1';
  if (stateBefore.config.only) return 0;
  const scanned = scanGridSquares(stateBefore.grid, opponent, stateBefore.completedSquares, {
    pointToHit: stateBefore.config.pointToHit,
    goldDots: getActiveGoldDots(stateBefore),
    allowTilted: isTiltedAllowed(stateBefore.config),
    squareSizes: stateBefore.config.squareSizes,
  });
  return scanned.filter(
    (sq) =>
      sq.ownedCorners.length === 3 &&
      sq.emptyCorners.length === 1 &&
      sq.emptyCorners[0]?.row === move.row &&
      sq.emptyCorners[0]?.col === move.col,
  ).length;
}

export function isForkMove(stateBefore: GameState, move: Point, localPlayer: PlayerId): boolean {
  return classifyTacticalMove(stateBefore, move, localPlayer) === 'fork';
}

export function isOpponentLeadAtLeast(
  state: GameState,
  localPlayer: PlayerId,
  minDeficit: number,
): boolean {
  if (state.config.only) return false;
  const opponent: PlayerId = localPlayer === 'player1' ? 'player2' : 'player1';
  return state.scores[opponent] - state.scores[localPlayer] >= minDeficit;
}
