import type { PlayerId, Point } from '../grid/index.js';
import { isCellFree, setCell } from '../grid/index.js';
import { detectNewSquares } from '../squares/index.js';
import { evaluateGameOver } from '../endgame/index.js';
import { computeExtraTurn } from './bonusTurnPolicy.js';
import type { GameState, MoveResult } from './types.js';

function computeNextPlayer(current: PlayerId, extraTurn: boolean, isSolo: boolean): PlayerId {
  if (extraTurn) {
    return current;
  }
  if (isSolo) {
    return 'player1';
  }
  return current === 'player1' ? 'player2' : 'player1';
}

export function applyMove(state: GameState, move: Point, elapsedMs?: number): MoveResult {
  if (state.endResult.isGameOver || !isCellFree(state.grid, move)) {
    throw new Error('Illegal move: point is occupied or game is over');
  }
  const player = state.activePlayer;
  const newGrid = setCell(state.grid, move, player);
  const newSquares = detectNewSquares(newGrid, move, player, {
    existingSquares: state.completedSquares,
    pointToHit: state.config.pointToHit,
  });
  const extraTurn = computeExtraTurn(newSquares);
  const nextPlayer = computeNextPlayer(player, extraTurn, state.config.only);
  const newScores = Object.freeze({
    ...state.scores,
    [player]: (state.scores[player] ?? 0) + newSquares.length,
  });
  const newCompleted = Object.freeze([...state.completedSquares, ...newSquares]);
  const newMovesCount = player === 'player1' ? state.movesCount + 1 : state.movesCount;
  const currentElapsedMs = elapsedMs ?? state.elapsedMs;
  const endResult = evaluateGameOver({
    grid: newGrid,
    scores: newScores,
    movesCount: newMovesCount,
    completedSquares: newCompleted,
    config: state.config,
    elapsedMs: currentElapsedMs,
  });
  const newState: GameState = Object.freeze({
    config: state.config,
    grid: newGrid,
    activePlayer: nextPlayer,
    movesCount: newMovesCount,
    scores: newScores,
    completedSquares: newCompleted,
    endResult,
    elapsedMs: currentElapsedMs,
  });
  return Object.freeze({ state: newState, newSquares, extraTurn });
}
