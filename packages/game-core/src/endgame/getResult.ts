import type { GameState } from '../turn/types.js';
import type { GameEndResult } from './types.js';
import { evaluateGameOver } from './evaluator.js';

export function getResult(state: GameState, elapsedMs?: number): GameEndResult | null {
  if (elapsedMs !== undefined && !state.endResult.isGameOver) {
    const end = evaluateGameOver({
      grid: state.grid,
      scores: state.scores,
      movesCount: state.movesCount,
      completedSquares: state.completedSquares,
      config: state.config,
      elapsedMs,
    });
    return end.isGameOver ? end : null;
  }
  return state.endResult.isGameOver ? state.endResult : null;
}
