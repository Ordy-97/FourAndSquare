import type { PlayerId, Point } from '../grid/index.js';
import { isCellFree } from '../grid/index.js';
import type { Square } from '../squares/index.js';
import { evaluateGameOver } from '../endgame/index.js';
import {
  computeCapturedGold,
  computeSquareScore,
  getGoldDots,
  type SubmergedPlayerDot,
} from '../modifiers/index.js';
import type { GameState } from './types.js';

export function assertLegalMove(state: GameState, move: Point): void {
  if (state.endResult.isGameOver || !isCellFree(state.grid, move)) {
    throw new Error('Illegal move: point is occupied or game is over');
  }
}

export function computeNextPlayer(
  current: PlayerId,
  extraTurn: boolean,
  isSolo: boolean,
): PlayerId {
  if (extraTurn) return current;
  if (isSolo) return 'player1';
  return current === 'player1' ? 'player2' : 'player1';
}

export function updateDoubleMoves(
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

export interface NextTurnDetails {
  readonly newGrid: GameState['grid'];
  readonly nextPlayer: PlayerId;
  readonly newSquares: readonly Square[];
  readonly elapsedMs?: number;
  readonly activeGoldDots?: readonly Point[];
  readonly iceDots?: readonly Point[];
  readonly pendingThawCount?: number;
  readonly tideTurnCount?: number;
  readonly tideLevel?: number;
  readonly submergedDots?: readonly Point[];
  readonly submergedPlayerDots?: readonly SubmergedPlayerDot[];
  readonly doubleSquareMoves?: Readonly<Record<PlayerId, number>>;
}

function computeNextScores(
  state: GameState,
  player: PlayerId,
  newSquares: readonly Square[],
  activeGold: readonly Point[],
): Readonly<Record<PlayerId, number>> {
  const added = newSquares.reduce(
    (sum, s) => sum + computeSquareScore(s, state.config, activeGold),
    0,
  );
  return Object.freeze({ ...state.scores, [player]: (state.scores[player] ?? 0) + added });
}

export function buildNextGameState(state: GameState, details: NextTurnDetails): GameState {
  const player = state.activePlayer;
  const activeGold = details.activeGoldDots ?? state.activeGoldDots ?? getGoldDots(state.config);
  const newScores = computeNextScores(state, player, details.newSquares, activeGold);
  const newCompleted = Object.freeze([...state.completedSquares, ...details.newSquares]);
  const newMovesCount = player === 'player1' ? state.movesCount + 1 : state.movesCount;
  const currentElapsedMs = details.elapsedMs ?? state.elapsedMs;
  const capturedGold = computeCapturedGold(newCompleted, activeGold);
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
    activeGoldDots: details.activeGoldDots,
    iceDots: details.iceDots,
    pendingThawCount: details.pendingThawCount ?? 0,
    tideTurnCount: details.tideTurnCount,
    tideLevel: details.tideLevel,
    submergedDots: details.submergedDots,
    submergedPlayerDots: details.submergedPlayerDots,
    doubleSquareMoves: details.doubleSquareMoves,
  });
}
