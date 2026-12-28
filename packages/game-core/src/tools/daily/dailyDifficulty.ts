import type { LevelConfig } from '../../config/index.js';
import { isSquareCounted } from '../../config/index.js';
import type { Point } from '../../grid/index.js';
import { createGrid, setCell } from '../../grid/index.js';
import { getGoldDots, getIceDots, getNeutralDots } from '../../modifiers/index.js';
import { scanGridSquares } from '../../ai/priorities/squareScanner.js';
import { isPointInSquare, isTiltedAllowed, type Square } from '../../squares/index.js';
import { applyMove, createGame } from '../../turn/index.js';
import type { PuzzleSolverResult } from '../solver/index.js';
import { DAILY_DIFFICULTY_CONFIG, type DailyFamilyId } from './dailyConfig.js';
import { DAILY_FAMILIES } from './dailyFamilies.js';

export interface ReplaySolutionResult {
  readonly won: boolean;
  readonly movesUsed: number;
  readonly hasSetupMove: boolean;
  readonly usedThaw: boolean;
  readonly usedNeutral: boolean;
  readonly usedGold: boolean;
  readonly usedSize2Plus: boolean;
  readonly usedTilted: boolean;
}

function buildNeutralPreList(config: LevelConfig) {
  const list = [...(config.preList ?? [])];
  const seen = new Set(list.map((p) => `${p.point.row},${p.point.col}`));
  for (const nd of getNeutralDots(config)) {
    const key = `${nd.row},${nd.col}`;
    if (!seen.has(key)) {
      seen.add(key);
      list.push({ point: nd, player: 'neutral' as const });
    }
  }
  return list;
}

function buildDecoyGrid(config: LevelConfig) {
  const iceDots = getIceDots(config);
  const preList = buildNeutralPreList(config);
  const grid = createGrid(
    config.nbRow,
    config.nbCol,
    [...config.inactiveDots, ...iceDots],
    preList,
  );
  const hit = config.pointToHit;
  return hit && grid.cells[hit.row]?.[hit.col] === 'empty' ? setCell(grid, hit, 'player1') : grid;
}

export function countDecoys(config: LevelConfig, solverResult: PuzzleSolverResult): number {
  const grid = buildDecoyGrid(config);
  const optimalKeys = new Set(
    solverResult.optimalSolutions.flatMap((sol) => sol.map((pt) => `${pt.row},${pt.col}`)),
  );
  const scanned = scanGridSquares(grid, 'player1', [], {
    pointToHit: config.pointToHit,
    goldDots: getGoldDots(config),
    allowTilted: isTiltedAllowed(config),
    squareSizes: config.squareSizes,
  });
  return scanned.filter((sq) => {
    const closing =
      sq.ownedCorners.length === 3 && sq.emptyCorners.length === 1 ? sq.emptyCorners[0] : undefined;
    return closing !== undefined && !optimalKeys.has(`${closing.row},${closing.col}`);
  }).length;
}

interface ReplayFlags {
  hasSetupMove: boolean;
  usedThaw: boolean;
  usedNeutral: boolean;
  usedGold: boolean;
  usedSize2Plus: boolean;
  usedTilted: boolean;
}

function recordSquareFlags(
  counted: readonly Square[],
  goldDots: readonly Point[],
  neutralKeys: Set<string>,
  flags: ReplayFlags,
): void {
  if (counted.length === 0) flags.hasSetupMove = true;
  for (const sq of counted) {
    if (sq.size >= 2 && !sq.isTilted) flags.usedSize2Plus = true;
    if (sq.isTilted) flags.usedTilted = true;
    if (sq.corners.some((c) => neutralKeys.has(`${c.row},${c.col}`))) flags.usedNeutral = true;
    if (goldDots.some((g) => isPointInSquare(sq, g))) flags.usedGold = true;
  }
}

export function replaySolutionCheck(
  config: LevelConfig,
  solution: readonly Point[],
): ReplaySolutionResult {
  const goldDots = getGoldDots(config);
  const neutralKeys = new Set(getNeutralDots(config).map((p) => `${p.row},${p.col}`));
  const flags: ReplayFlags = {
    hasSetupMove: false,
    usedThaw: false,
    usedNeutral: false,
    usedGold: false,
    usedSize2Plus: false,
    usedTilted: false,
  };
  let state = createGame(config);
  for (const pt of solution) {
    if (state.endResult.isGameOver) break;
    const res = applyMove(state, pt);
    state = res.state;
    if ((res.thawedDots?.length ?? 0) > 0) flags.usedThaw = true;
    recordSquareFlags(res.newSquares.filter(isSquareCounted), goldDots, neutralKeys, flags);
  }
  const maxMoves = config.coups ?? Number.POSITIVE_INFINITY;
  return {
    won: Boolean(state.endResult.isVictory) && state.movesCount <= maxMoves,
    movesUsed: state.movesCount,
    ...flags,
  };
}

export interface DailyDifficultyInput {
  readonly family: DailyFamilyId;
  readonly coups: number;
  readonly decoyCount: number;
  readonly botSolveRate?: number;
}

export function computeDailyDifficulty(
  input: DailyDifficultyInput,
  solverResult: PuzzleSolverResult,
): number {
  const familySpec = DAILY_FAMILIES[input.family];
  const effectiveGreedy = solverResult.greedyMoves > 0 ? solverResult.greedyMoves : input.coups + 2;
  const greedyGap = Math.max(0, Math.min(3, effectiveGreedy - solverResult.optimum));
  const margin = Math.max(0, input.coups - solverResult.optimum);
  const optBonus = solverResult.optimum * 4;
  const solBonus =
    (DAILY_DIFFICULTY_CONFIG.maxOptimalSolutions - solverResult.optimalCount + 1) * 2.5;
  const decoyBonus = Math.min(5, input.decoyCount) * 1.2;
  const botBonus = input.botSolveRate !== undefined ? (0.25 - input.botSolveRate) * 10 : 1;
  const raw =
    38 +
    optBonus +
    greedyGap * 1.5 +
    solBonus +
    decoyBonus -
    margin * 1.5 +
    botBonus +
    familySpec.difficultyWeight;
  return Math.round(Math.max(0, Math.min(100, raw)) * 10) / 10;
}
