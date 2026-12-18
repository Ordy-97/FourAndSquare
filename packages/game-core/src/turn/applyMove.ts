import { filterCountedSquares } from '../config/index.js';
import type { PlayerId, Point } from '../grid/index.js';
import { setCell } from '../grid/index.js';
import { detectNewSquares, isTiltedAllowed, type Square } from '../squares/index.js';
import { getGoldDots, updateGoldDotsAtTurn } from '../modifiers/index.js';
import { computeExtraTurn } from './bonusTurnPolicy.js';
import { determineGridAndIce } from './applyThaw.js';
import { resolveTideStep } from './applyTideStep.js';
import {
  assertLegalMove,
  buildNextGameState,
  computeNextPlayer,
  updateDoubleMoves,
} from './turnHelpers.js';
import type { ApplyMoveOptions, GameState, MoveResult } from './types.js';

function resolveTurnState(
  state: GameState,
  newSquares: readonly Square[],
  options?: ApplyMoveOptions,
): { nextPlayer: PlayerId; extraTurn: boolean; comboExtraTurn: boolean; replayConsumed: boolean } {
  const player = state.activePlayer;
  const comboExtraTurn = computeExtraTurn(newSquares);
  const replayConsumed = Boolean(options?.replayActive && player === 'player1');
  const extraTurn = comboExtraTurn || replayConsumed;
  const nextPlayer = computeNextPlayer(player, extraTurn, state.config.only);
  return { nextPlayer, extraTurn, comboExtraTurn, replayConsumed };
}

function resolveTurnEffects(
  state: GameState,
  initialNewGrid: GameState['grid'],
  newSquares: readonly Square[],
  options?: ApplyMoveOptions,
) {
  const player = state.activePlayer;
  const turn = resolveTurnState(state, newSquares, options);
  const thaw = determineGridAndIce(state, initialNewGrid, newSquares, options);
  const tide = resolveTideStep(state, thaw.grid, turn.extraTurn);
  const newMovesCount = player === 'player1' ? state.movesCount + 1 : state.movesCount;
  const gold = updateGoldDotsAtTurn(
    state.config,
    tide.grid,
    state.activeGoldDots ?? getGoldDots(state.config),
    newMovesCount + 1,
  );
  return { turn, thaw, tide, gold };
}

function createMoveResult(
  newState: GameState,
  newSquares: readonly Square[],
  fx: ReturnType<typeof resolveTurnEffects>,
): MoveResult {
  return Object.freeze({
    state: newState,
    newSquares,
    extraTurn: fx.turn.extraTurn,
    comboExtraTurn: fx.turn.comboExtraTurn,
    replayConsumed: fx.turn.replayConsumed,
    thawedDots: fx.thaw.thawedDots,
    tideExtinguished: fx.tide.tideExtinguished,
    newGoldDots: fx.gold.newGoldDots.length > 0 ? fx.gold.newGoldDots : undefined,
  });
}

export function applyMove(
  state: GameState,
  move: Point,
  elapsedMs?: number,
  options?: ApplyMoveOptions,
): MoveResult {
  assertLegalMove(state, move);
  const player = state.activePlayer;
  const initialNewGrid = setCell(state.grid, move, player);
  const newSquares = detectNewSquares(initialNewGrid, move, player, {
    existingSquares: state.completedSquares,
    pointToHit: state.config.pointToHit,
    allowTilted: isTiltedAllowed(state.config),
    squareSizes: state.config.squareSizes,
  });
  const countedNew = filterCountedSquares(newSquares);
  const fx = resolveTurnEffects(state, initialNewGrid, countedNew, options);
  const newState = buildNextGameState(state, {
    newGrid: fx.tide.grid,
    nextPlayer: fx.turn.nextPlayer,
    newSquares,
    elapsedMs,
    activeGoldDots: fx.gold.activeGoldDots,
    iceDots: fx.thaw.iceDots,
    pendingThawCount: fx.thaw.pending,
    tideTurnCount: fx.tide.tideTurnCount,
    tideLevel: fx.tide.tideLevel,
    submergedDots: fx.tide.submergedDots,
    submergedPlayerDots: fx.tide.submergedPlayerDots,
    doubleSquareMoves: updateDoubleMoves(state.doubleSquareMoves, player, countedNew.length),
  });
  return createMoveResult(newState, newSquares, fx);
}
