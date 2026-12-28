import type { LevelConfig } from '../../config/index.js';
import { getSquareBasePoints, isSquareCounted } from '../../config/index.js';
import type { CellState, Grid, Point } from '../../grid/index.js';
import { getGoldDots, squareContainsGoldDot } from '../../modifiers/index.js';
import { scanGridSquares } from '../../ai/priorities/squareScanner.js';
import {
  detectNewSquares,
  isSquareMatchingShape,
  isTiltedAllowed,
  type Square,
} from '../../squares/index.js';
import { applyMove, createGame, legalMoves, type GameState } from '../../turn/index.js';
import type { RandomPort } from '../../types.js';
import { DAILY_DIFFICULTY_CONFIG } from './dailyConfig.js';

export function createSeededRandomPort(seed: number): RandomPort {
  let state = seed >>> 0;
  return {
    next: () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    },
  };
}

export interface ReferenceBotResult {
  readonly solveRate: number;
  readonly wins: number;
  readonly trials: number;
}

export interface ReferenceBotOptions {
  readonly earlyAbortBand?: { readonly min: number; readonly max: number };
}

function buildThreatWeights(state: GameState, config: LevelConfig): Map<string, number> {
  const weights = new Map<string, number>();
  const scanned = scanGridSquares(state.grid, 'player1', state.completedSquares, {
    pointToHit: config.pointToHit,
    goldDots: state.activeGoldDots ?? getGoldDots(config),
    allowTilted: isTiltedAllowed(config),
    squareSizes: config.squareSizes,
  });
  for (const sq of scanned) {
    if (sq.ownedCorners.length !== 2 || sq.emptyCorners.length === 0) continue;
    for (const pt of sq.emptyCorners) {
      const k = `${pt.row},${pt.col}`;
      weights.set(k, (weights.get(k) ?? 0) + DAILY_DIFFICULTY_CONFIG.botSetupWeight);
    }
  }
  return weights;
}

function scoreCountedBonus(
  counted: readonly Square[],
  config: LevelConfig,
  goldDots: readonly Point[],
): number {
  let gain = 0;
  for (const sq of counted) {
    const base = getSquareBasePoints(sq.size, config.squareSizes);
    gain += goldDots.length > 0 && squareContainsGoldDot(sq, goldDots) ? base * 2 : base;
  }
  const obj = config.objective;
  if (obj?.type === 'shape' && counted.some((s) => isSquareMatchingShape(s, obj.shape)))
    gain += 1.5;
  if (obj?.type === 'doubleSquare' && counted.length >= 2) gain += 4;
  return gain;
}

interface BotMoveEvalCtx {
  readonly state: GameState;
  readonly scratch: CellState[][];
  readonly gridView: Grid;
  readonly threatWeights: Map<string, number>;
  readonly goldDots: readonly Point[];
}

function scoreBotMove(ctx: BotMoveEvalCtx, pt: Point): number {
  const { state, scratch, gridView, threatWeights, goldDots } = ctx;
  const row = scratch[pt.row];
  const prev = row?.[pt.col] ?? 'empty';
  if (row) row[pt.col] = 'player1';
  const newly = detectNewSquares(gridView, pt, 'player1', {
    existingSquares: state.completedSquares,
    pointToHit: state.config.pointToHit ?? undefined,
    allowTilted: isTiltedAllowed(state.config),
    squareSizes: state.config.squareSizes,
  });
  if (row) row[pt.col] = prev;
  const gain = scoreCountedBonus(newly.filter(isSquareCounted), state.config, goldDots);
  const setup = threatWeights.get(`${pt.row},${pt.col}`) ?? 0;
  return gain * DAILY_DIFFICULTY_CONFIG.botImmediateWeight + setup;
}

function pickNoisyMove(
  state: GameState,
  moves: readonly Point[],
  rng: RandomPort,
): Point | undefined {
  const scratch = state.grid.cells.map((r) => [...r]);
  const ctx: BotMoveEvalCtx = {
    state,
    scratch,
    gridView: { nbRow: state.grid.nbRow, nbCol: state.grid.nbCol, cells: scratch },
    threatWeights: buildThreatWeights(state, state.config),
    goldDots: state.activeGoldDots ?? getGoldDots(state.config),
  };
  const amp = DAILY_DIFFICULTY_CONFIG.botNoiseAmplitude;
  let best: Point | undefined;
  let bestScore = Number.NEGATIVE_INFINITY;
  for (const pt of moves) {
    const score = scoreBotMove(ctx, pt) + (rng.next() - 0.5) * 2 * amp;
    if (score > bestScore) {
      bestScore = score;
      best = pt;
    }
  }
  return best;
}

function playSingleBotTrial(initialState: GameState, rng: RandomPort): boolean {
  let state = initialState;
  const maxMoves = state.config.coups ?? 6;
  while (!state.endResult.isGameOver && state.movesCount < maxMoves) {
    const moves = legalMoves(state);
    const chosen = moves.length > 0 ? pickNoisyMove(state, moves, rng) : undefined;
    if (!chosen) break;
    state = applyMove(state, chosen).state;
  }
  return Boolean(state.endResult.isVictory);
}

function shouldAbortAt50(
  wins: number,
  band: { readonly min: number; readonly max: number },
): boolean {
  return wins < Math.max(0, Math.floor(band.min * 50) - 3) || wins > Math.ceil(band.max * 50) + 6;
}

export function evaluateReferenceBot(
  config: LevelConfig,
  rng: RandomPort,
  trials = DAILY_DIFFICULTY_CONFIG.botTrials,
  options?: ReferenceBotOptions,
): ReferenceBotResult {
  const initialState = createGame(config);
  let wins = 0;
  for (let i = 0; i < trials; i += 1) {
    if (playSingleBotTrial(initialState, rng)) wins += 1;
    if (
      i === 49 &&
      trials >= 100 &&
      options?.earlyAbortBand &&
      shouldAbortAt50(wins, options.earlyAbortBand)
    ) {
      return { solveRate: Math.round((wins / 50) * 1000) / 1000, wins, trials: 50 };
    }
  }
  return { solveRate: trials > 0 ? Math.round((wins / trials) * 1000) / 1000 : 0, wins, trials };
}
