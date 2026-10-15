import type { PlayerId } from '../grid/index.js';
import { evaluateGameOver } from '../endgame/index.js';
import type { GameState } from './types.js';

export function skipTurn(state: GameState, elapsedMs?: number): GameState {
  if (state.endResult.isGameOver) {
    return state;
  }
  const nextPlayer: PlayerId = state.config.only
    ? 'player1'
    : state.activePlayer === 'player1'
      ? 'player2'
      : 'player1';
  const newMovesCount = state.activePlayer === 'player1' ? state.movesCount + 1 : state.movesCount;
  const currentElapsedMs = elapsedMs ?? state.elapsedMs;
  const endResult = evaluateGameOver({
    grid: state.grid,
    scores: state.scores,
    movesCount: newMovesCount,
    completedSquares: state.completedSquares,
    config: state.config,
    elapsedMs: currentElapsedMs,
  });
  return Object.freeze({
    config: state.config,
    grid: state.grid,
    activePlayer: nextPlayer,
    movesCount: newMovesCount,
    scores: state.scores,
    completedSquares: state.completedSquares,
    endResult,
    elapsedMs: currentElapsedMs,
  });
}
