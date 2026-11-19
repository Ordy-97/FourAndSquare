import type { Point } from '../grid/index.js';
import { pointsEqual } from '../grid/index.js';
import { chooseIceDotToThaw, findClosestIceDot, thawIceDot } from '../modifiers/index.js';
import { evaluateGameOver } from '../endgame/index.js';
import type { ApplyMoveOptions, GameState } from './types.js';
import type { Square } from '../squares/index.js';

function pickThawCandidate(
  state: GameState,
  sq: Square,
  currentIce: readonly Point[],
  requested?: Point,
): Point {
  if (requested && currentIce.some((d) => pointsEqual(d, requested))) {
    return requested;
  }
  if (state.activePlayer === 'player2') {
    const aiChoice = chooseIceDotToThaw({
      grid: state.grid,
      player: 'player2',
      square: sq,
      iceDots: currentIce,
      aiLevel: state.config.iaLevel,
    });
    if (aiChoice) return aiChoice;
  }
  return findClosestIceDot(sq, currentIce) ?? sq.topLeft;
}

export function resolveAutoThaw(
  state: GameState,
  newSquares: readonly Square[],
  options?: ApplyMoveOptions,
): { nextGrid: GameState['grid']; nextIceDots: readonly Point[]; thawedDots: readonly Point[] } {
  let currentGrid = state.grid;
  let currentIce = state.iceDots ?? [];
  const thawed: Point[] = [];
  const countToThaw = Math.min(newSquares.length, currentIce.length);

  for (let i = 0; i < countToThaw; i += 1) {
    const sq = newSquares[i] ?? newSquares[0];
    if (!sq) break;
    const candidate = pickThawCandidate(state, sq, currentIce, options?.thawDots?.[i]);
    const res = thawIceDot(currentGrid, currentIce, candidate);
    currentGrid = res.nextGrid;
    currentIce = res.nextIceDots;
    thawed.push(candidate);
  }

  return { nextGrid: currentGrid, nextIceDots: currentIce, thawedDots: thawed };
}

function resolveTargetThaw(state: GameState, iceDots: readonly Point[], dot?: Point): Point {
  if (dot && iceDots.some((d) => pointsEqual(d, dot))) return dot;
  const lastSq = state.completedSquares[state.completedSquares.length - 1];
  const closest = lastSq ? findClosestIceDot(lastSq, iceDots) : null;
  return closest ?? iceDots[0] ?? { row: 0, col: 0 };
}

export function applyThaw(
  state: GameState,
  dot?: Point,
): { state: GameState; thawedDot: Point | null } {
  const iceDots = state.iceDots ?? [];
  if (iceDots.length === 0) return { state, thawedDot: null };

  const target = resolveTargetThaw(state, iceDots, dot);
  const { nextGrid, nextIceDots } = thawIceDot(state.grid, iceDots, target);
  const nextPending = state.pendingThawCount ? Math.max(0, state.pendingThawCount - 1) : 0;
  const endResult = evaluateGameOver({
    grid: nextGrid,
    scores: state.scores,
    movesCount: state.movesCount,
    completedSquares: state.completedSquares,
    config: state.config,
    elapsedMs: state.elapsedMs,
    capturedGold: state.capturedGold,
  });

  const nextState: GameState = Object.freeze({
    ...state,
    grid: nextGrid,
    iceDots: nextIceDots,
    pendingThawCount: nextPending,
    endResult,
  });

  return { state: nextState, thawedDot: target };
}
