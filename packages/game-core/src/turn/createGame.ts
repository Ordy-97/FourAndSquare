import type { LevelConfig, LevelConfigInput, PrePlacedDot } from '../config/index.js';
import { parseLevelConfig } from '../config/index.js';
import type { Grid, Point } from '../grid/index.js';
import { createGrid } from '../grid/index.js';
import { evaluateGameOver } from '../endgame/index.js';
import { detectNewSquares, type Square } from '../squares/index.js';
import {
  computeSquareScore,
  computeCapturedGold,
  getGoldDots,
  getIceDots,
} from '../modifiers/index.js';
import type { GameState } from './types.js';

function detectInitialSquares(
  grid: Grid,
  preList: readonly PrePlacedDot[],
  pointToHit?: Point | null,
): readonly Square[] {
  const squares: Square[] = [];
  const p1Squares: Square[] = [];
  const p2Squares: Square[] = [];
  for (const pre of preList) {
    const existing = pre.player === 'player1' ? p1Squares : p2Squares;
    const newly = detectNewSquares(grid, pre.point, pre.player, {
      existingSquares: existing,
      pointToHit: pointToHit ?? undefined,
    });
    if (pre.player === 'player1') {
      p1Squares.push(...newly);
    } else {
      p2Squares.push(...newly);
    }
    squares.push(...newly);
  }
  return squares;
}

export function createGame(rawConfig: LevelConfigInput | LevelConfig): GameState {
  const config = parseLevelConfig(rawConfig);
  const iceDots = getIceDots(config);
  const allInactive =
    iceDots.length > 0 ? [...config.inactiveDots, ...iceDots] : config.inactiveDots;
  const grid = createGrid(config.nbRow, config.nbCol, allInactive, config.preList);
  const initialSquares = detectInitialSquares(grid, config.preList ?? [], config.pointToHit);
  const p1Count = initialSquares
    .filter((s) => s.completedBy === 'player1')
    .reduce((sum, s) => sum + computeSquareScore(s, config), 0);
  const p2Count = initialSquares
    .filter((s) => s.completedBy === 'player2')
    .reduce((sum, s) => sum + computeSquareScore(s, config), 0);
  const scores = Object.freeze({ player1: p1Count, player2: p2Count });
  const completedSquares = Object.freeze(initialSquares);
  const capturedGold = computeCapturedGold(completedSquares, getGoldDots(config));
  const endResult = evaluateGameOver({
    grid,
    scores,
    movesCount: 0,
    completedSquares,
    config,
    capturedGold,
  });
  return Object.freeze({
    config,
    grid,
    activePlayer: 'player1',
    movesCount: 0,
    scores,
    completedSquares,
    endResult,
    capturedGold,
    iceDots,
    pendingThawCount: 0,
  });
}
