import type { LevelConfig } from '../../config/index.js';
import { computeMinPointsForSquares } from './minPoints.js';
import type { LevelMetadata, LevelValidationIssue } from './types.js';

function checkMinMovesForStars(
  config: LevelConfig,
  minMoves: number,
  minPoints: number,
  meta?: LevelMetadata,
): LevelValidationIssue | null {
  if (config.stars?.metric !== 'moves' || config.stars.three >= minMoves) return null;
  return {
    rule: 'minPoints',
    levelId: meta?.id,
    levelNumber: meta?.number,
    message: `Target ${config.totalPoint} squares requires >= ${minMoves} moves (min ${minPoints} pts), but stars.three is ${config.stars.three}`,
  };
}

function checkMinMovesForCoups(
  config: LevelConfig,
  minMoves: number,
  meta?: LevelMetadata,
): LevelValidationIssue | null {
  if (config.coups === undefined || config.coups >= minMoves) return null;
  return {
    rule: 'minPoints',
    levelId: meta?.id,
    levelNumber: meta?.number,
    message: `Target ${config.totalPoint} squares requires >= ${minMoves} moves, but coups ceiling is ${config.coups}`,
  };
}

export function checkMinPoints(config: LevelConfig, meta?: LevelMetadata): LevelValidationIssue[] {
  const totalPoint = config.totalPoint ?? 0;
  if (totalPoint <= 0) return [];
  const preList = config.preList ?? [];
  const customPts = config.squareSizes?.points ? Object.values(config.squareSizes.points) : [];
  const maxPerSquare = customPts.length > 0 ? Math.max(1, ...customPts) : 1;
  const minSquaresNeeded = Math.ceil(totalPoint / maxPerSquare);
  const minPoints = computeMinPointsForSquares(minSquaresNeeded, config.nbRow, config.nbCol);
  const p1Pre = preList.filter((p) => p.player === 'player1' || p.player === 'neutral').length;
  const minMoves = Math.max(0, minPoints - p1Pre);

  const starIssue = checkMinMovesForStars(config, minMoves, minPoints, meta);
  const coupsIssue = checkMinMovesForCoups(config, minMoves, meta);
  return [starIssue, coupsIssue].filter((x): x is LevelValidationIssue => x !== null);
}

export function checkMovesCeiling(
  config: LevelConfig,
  meta?: LevelMetadata,
): LevelValidationIssue | null {
  if (config.coups === undefined) return null;
  const totalCells = config.nbRow * config.nbCol;
  const inactives = config.inactiveDots ?? [];
  const preList = config.preList ?? [];
  const freeCells = totalCells - inactives.length - preList.length;
  const maxPossible = config.only ? freeCells : Math.ceil(freeCells / 2);

  if (config.coups < maxPossible) return null;
  return {
    rule: 'movesCeiling',
    levelId: meta?.id,
    levelNumber: meta?.number,
    message: `Moves ceiling (${config.coups}) must be strictly less than maximum possible moves (${maxPossible})`,
  };
}

export function checkAiExplicit(
  config: LevelConfig,
  meta?: LevelMetadata,
): LevelValidationIssue | null {
  if (config.only) return null;
  const rawAi = meta?.rawConfig ? meta.rawConfig.iaLevel : config.iaLevel;
  if (rawAi !== undefined && rawAi !== null) return null;
  return {
    rule: 'iaLevel',
    levelId: meta?.id,
    levelNumber: meta?.number,
    message: 'Level with only: false must have an explicit iaLevel',
  };
}

export function checkSecondsMetric(
  config: LevelConfig,
  meta?: LevelMetadata,
): LevelValidationIssue | null {
  if (config.stars?.metric !== 'seconds') return null;
  const totalTime = config.totalTime ?? 0;
  if (totalTime <= 0) {
    return {
      rule: 'secondsCoherence',
      levelId: meta?.id,
      levelNumber: meta?.number,
      message: 'Star metric is seconds but totalTime is not set or <= 0',
    };
  }
  if (config.stars.two > totalTime) {
    return {
      rule: 'secondsCoherence',
      levelId: meta?.id,
      levelNumber: meta?.number,
      message: `Star threshold two (${config.stars.two}s) exceeds totalTime (${totalTime}s)`,
    };
  }
  return null;
}

export function checkSprintMetric(
  config: LevelConfig,
  meta?: LevelMetadata,
): LevelValidationIssue | null {
  const totalTime = config.totalTime ?? 0;
  if (totalTime <= 0 || config.stars?.metric !== 'moves' || config.coups !== undefined) {
    return null;
  }
  return {
    rule: 'secondsCoherence',
    levelId: meta?.id,
    levelNumber: meta?.number,
    message: 'Sprint level with totalTime should measure stars in seconds, not moves',
  };
}

export function checkStarOrdering(
  config: LevelConfig,
  meta?: LevelMetadata,
): LevelValidationIssue | null {
  if (!config.stars) return null;
  const { metric, two, three } = config.stars;
  const isMargin = metric === 'margin';
  const isInvalid = isMargin ? three <= two : three >= two;
  if (!isInvalid) return null;

  return {
    rule: 'starOrdering',
    levelId: meta?.id,
    levelNumber: meta?.number,
    message: `For ${metric}, three (${three}) must be ${isMargin ? '>' : '<'} two (${two})`,
  };
}

export function checkStarSlotsGold(
  config: LevelConfig,
  meta?: LevelMetadata,
): LevelValidationIssue | null {
  if (config.starSlots?.motif !== 'gold') return null;
  if (config.modifiers.some((m) => m.type === 'gold')) return null;
  return {
    rule: 'starSlotsGold',
    levelId: meta?.id,
    levelNumber: meta?.number,
    message: "starSlots.motif 'gold' requires a gold modifier",
  };
}
