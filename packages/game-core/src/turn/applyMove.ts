import type { PlayerId, Point } from '../grid/index.js';
import { isCellFree, setCell } from '../grid/index.js';
import { detectNewSquares, isTiltedAllowed, type Square } from '../squares/index.js';
import { evaluateGameOver } from '../endgame/index.js';
import {
  computeSquareScore,
  computeCapturedGold,
  getGoldDots,
  type SubmergedPlayerDot,
} from '../modifiers/index.js';
import { computeExtraTurn } from './bonusTurnPolicy.js';
import { determineGridAndIce } from './applyThaw.js';
import { resolveTideStep } from './applyTideStep.js';
import type { ApplyMoveOptions, GameState, MoveResult } from './types.js';

function computeNextPlayer(current: PlayerId, extraTurn: boolean, isSolo: boolean): PlayerId {
  if (extraTurn) return current;
  if (isSolo) return 'player1';
  return current === 'player1' ? 'player2' : 'player1';
}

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

interface NextTurnDetails {
  readonly newGrid: GameState['grid'];
  readonly nextPlayer: PlayerId;
  readonly newSquares: readonly Square[];
  readonly elapsedMs?: number;
  readonly iceDots?: readonly Point[];
  readonly pendingThawCount?: number;
  readonly tideTurnCount?: number;
  readonly tideLevel?: number;
  readonly submergedDots?: readonly Point[];
  readonly submergedPlayerDots?: readonly SubmergedPlayerDot[];
  readonly doubleSquareMoves?: Readonly<Record<PlayerId, number>>;
}

function updateDoubleMoves(
  current: Readonly<Record<PlayerId, number>> | undefined,
  player: PlayerId,
  count: number,
): Readonly<Record<PlayerId, number>> {
  const prev = current?.[player] ?? 0;
  const next = count >= 2 ? prev + 1 : prev;
  return Object.freeze({
    player1: player === 'player1' ? next : (current?.player1 ?? 0),
    player2: player === 'player2' ? next : (current?.player2 ?? 0),
  });
}

function buildNextGameState(state: GameState, details: NextTurnDetails): GameState {
  const player = state.activePlayer;
  const addedScore = details.newSquares.reduce(
    (sum, s) => sum + computeSquareScore(s, state.config),
    0,
  );
  const newScores = Object.freeze({
    ...state.scores,
    [player]: (state.scores[player] ?? 0) + addedScore,
  });
  const newCompleted = Object.freeze([...state.completedSquares, ...details.newSquares]);
  const newMovesCount = player === 'player1' ? state.movesCount + 1 : state.movesCount;
  const currentElapsedMs = details.elapsedMs ?? state.elapsedMs;
  const capturedGold = computeCapturedGold(newCompleted, getGoldDots(state.config));
  const endResult = evaluateGameOver({
    grid: details.newGrid,
    scores: newScores,
    movesCount: newMovesCount,
    completedSquares: newCompleted,
    config: state.config,
    elapsedMs: currentElapsedMs,
    capturedGold,
    doubleSquareMoves: details.doubleSquareMoves,
  });
  return Object.freeze({
    config: state.config,
    grid: details.newGrid,
    activePlayer: details.nextPlayer,
    movesCount: newMovesCount,
    scores: newScores,
    completedSquares: newCompleted,
    endResult,
    elapsedMs: currentElapsedMs,
    capturedGold,
    iceDots: details.iceDots,
    pendingThawCount: details.pendingThawCount ?? 0,
    tideTurnCount: details.tideTurnCount,
    tideLevel: details.tideLevel,
    submergedDots: details.submergedDots,
    submergedPlayerDots: details.submergedPlayerDots,
    doubleSquareMoves: details.doubleSquareMoves,
  });
}

function assertLegalMove(state: GameState, move: Point): void {
  if (state.endResult.isGameOver || !isCellFree(state.grid, move)) {
    throw new Error('Illegal move: point is occupied or game is over');
  }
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
  });
  const turn = resolveTurnState(state, newSquares, options);
  const thaw = determineGridAndIce(state, initialNewGrid, newSquares, options);
  const tide = resolveTideStep(state, thaw.grid, turn.extraTurn);
  const newState = buildNextGameState(state, {
    newGrid: tide.grid,
    nextPlayer: turn.nextPlayer,
    newSquares,
    elapsedMs,
    iceDots: thaw.iceDots,
    pendingThawCount: thaw.pending,
    tideTurnCount: tide.tideTurnCount,
    tideLevel: tide.tideLevel,
    submergedDots: tide.submergedDots,
    submergedPlayerDots: tide.submergedPlayerDots,
    doubleSquareMoves: updateDoubleMoves(state.doubleSquareMoves, player, newSquares.length),
  });
  return Object.freeze({
    state: newState,
    newSquares,
    extraTurn: turn.extraTurn,
    comboExtraTurn: turn.comboExtraTurn,
    replayConsumed: turn.replayConsumed,
    thawedDots: thaw.thawedDots,
    tideExtinguished: tide.tideExtinguished,
  });
}
