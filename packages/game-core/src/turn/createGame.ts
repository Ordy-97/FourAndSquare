import type { LevelConfig, LevelConfigInput } from '../config/index.js';
import { parseLevelConfig } from '../config/index.js';
import { createGrid } from '../grid/index.js';
import { evaluateGameOver } from '../endgame/index.js';
import type { GameState } from './types.js';

export function createGame(rawConfig: LevelConfigInput | LevelConfig): GameState {
  const config = parseLevelConfig(rawConfig);
  const grid = createGrid(config.nbRow, config.nbCol, config.inactiveDots, config.preList);
  const scores = Object.freeze({ player1: 0, player2: 0 });
  const completedSquares = Object.freeze([]);
  const endResult = evaluateGameOver({
    grid,
    scores,
    movesCount: 0,
    completedSquares,
    config,
  });
  return Object.freeze({
    config,
    grid,
    activePlayer: 'player1',
    movesCount: 0,
    scores,
    completedSquares,
    endResult,
  });
}
