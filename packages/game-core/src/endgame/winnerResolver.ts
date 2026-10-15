import type { Grid, PlayerId } from '../grid/index.js';
import type { LevelConfig } from '../config/index.js';
import type { Square } from '../squares/index.js';
import { hasPotentialSquares } from './potentialSquares.js';

function resolveWinnerNoConcede(
  scores: Readonly<Record<PlayerId, number>>,
  config: LevelConfig,
  grid?: Grid,
  completedSquares?: readonly Square[],
): { winner: PlayerId | 'draw' | null; isVictory: boolean } {
  if (scores.player2 > 0) {
    return { winner: 'player2', isVictory: false };
  }
  if (config.totalPoint > 0) {
    const isVictory = scores.player1 >= config.totalPoint;
    return { winner: isVictory ? 'player1' : null, isVictory };
  }
  const opponentCanScore =
    grid && hasPotentialSquares(grid, 'player2', completedSquares ?? [], config.pointToHit);
  const isVictory = !opponentCanScore;
  return { winner: isVictory ? 'player1' : 'player2', isVictory };
}

export function resolveWinner(
  scores: Readonly<Record<PlayerId, number>>,
  config: LevelConfig,
  grid?: Grid,
  completedSquares?: readonly Square[],
): { winner: PlayerId | 'draw' | null; isVictory: boolean } {
  if (config.victoryCondition === 'noConcede') {
    return resolveWinnerNoConcede(scores, config, grid, completedSquares);
  }
  if (config.only) {
    const isVictory =
      config.totalPoint > 0 ? scores.player1 >= config.totalPoint : scores.player1 > 0;
    return { winner: isVictory ? 'player1' : null, isVictory };
  }
  if (scores.player1 > scores.player2) {
    return { winner: 'player1', isVictory: true };
  }
  if (scores.player2 > scores.player1) {
    return { winner: 'player2', isVictory: false };
  }
  return { winner: 'draw', isVictory: false };
}
