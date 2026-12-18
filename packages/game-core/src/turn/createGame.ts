import type {
  LevelConfig,
  LevelConfigInput,
  PrePlacedDot,
  SquareSizesConfig,
} from '../config/index.js';
import { parseLevelConfig } from '../config/index.js';
import type { Grid, PlayerId, Point } from '../grid/index.js';
import { createGrid } from '../grid/index.js';
import { evaluateGameOver } from '../endgame/index.js';
import { detectNewSquares, type Square } from '../squares/index.js';
import {
  computeSquareScore,
  computeCapturedGold,
  resolveInitialGoldDots,
  getIceDots,
  getNeutralDots,
  getTideModifier,
} from '../modifiers/index.js';
import type { GameState } from './types.js';

function mergePreListWithNeutral(config: LevelConfig): readonly PrePlacedDot[] {
  const neutralDots = getNeutralDots(config);
  const list: PrePlacedDot[] = [...(config.preList ?? [])];
  const seen = new Set(list.map((p) => `${p.point.row},${p.point.col}`));
  for (const nd of neutralDots) {
    const key = `${nd.row},${nd.col}`;
    if (!seen.has(key)) {
      seen.add(key);
      list.push({ point: nd, player: 'neutral' });
    }
  }
  return list;
}

function detectInitialSquares(
  grid: Grid,
  preList: readonly PrePlacedDot[],
  pointToHit?: Point | null,
  squareSizes?: SquareSizesConfig,
): readonly Square[] {
  const squares: Square[] = [];
  const p1Squares: Square[] = [];
  const p2Squares: Square[] = [];
  for (const pre of preList) {
    if (pre.player !== 'player1' && pre.player !== 'player2') continue;
    const existing = pre.player === 'player1' ? p1Squares : p2Squares;
    const newly = detectNewSquares(grid, pre.point, pre.player, {
      existingSquares: existing,
      pointToHit: pointToHit ?? undefined,
      squareSizes,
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

function computeInitialScores(
  squares: readonly Square[],
  config: LevelConfig,
): Readonly<Record<PlayerId, number>> {
  const p1 = squares
    .filter((s) => s.completedBy === 'player1')
    .reduce((sum, s) => sum + computeSquareScore(s, config), 0);
  const p2 = squares
    .filter((s) => s.completedBy === 'player2')
    .reduce((sum, s) => sum + computeSquareScore(s, config), 0);
  return Object.freeze({ player1: p1, player2: p2 });
}

function buildInitialTideFields(hasTide: boolean) {
  if (!hasTide) return {};
  return { tideTurnCount: 0, tideLevel: 0, submergedDots: [], submergedPlayerDots: [] };
}

export function createGame(rawConfig: LevelConfigInput | LevelConfig): GameState {
  const config = parseLevelConfig(rawConfig);
  const iceDots = getIceDots(config);
  const allInactive =
    iceDots.length > 0 ? [...config.inactiveDots, ...iceDots] : config.inactiveDots;
  const preList = mergePreListWithNeutral(config);
  const grid = createGrid(config.nbRow, config.nbCol, allInactive, preList);
  const initialSquares = detectInitialSquares(grid, preList, config.pointToHit, config.squareSizes);
  const scores = computeInitialScores(initialSquares, config);
  const completedSquares = Object.freeze(initialSquares);
  const activeGoldDots = resolveInitialGoldDots(config, grid);
  const capturedGold = computeCapturedGold(completedSquares, activeGoldDots);
  const doubleSquareMoves = Object.freeze({ player1: 0, player2: 0 });
  const endResult = evaluateGameOver({
    grid,
    scores,
    movesCount: 0,
    completedSquares,
    config,
    capturedGold,
    doubleSquareMoves,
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
    activeGoldDots,
    iceDots,
    pendingThawCount: 0,
    doubleSquareMoves,
    ...buildInitialTideFields(Boolean(getTideModifier(config))),
  });
}
