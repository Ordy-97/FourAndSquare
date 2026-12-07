import type { LevelConfig, TideModifier } from '../../config/index.js';
import type { Point } from '../../grid/index.js';
import { solvePuzzle } from '../solver/solvePuzzle.js';
import type { LevelMetadata, LevelValidationIssue } from './types.js';

interface TargetPoint {
  point: Point;
  label: string;
}

function collectTideTargets(config: LevelConfig): TargetPoint[] {
  const targets: TargetPoint[] = [];
  if (config.pointToHit) targets.push({ point: config.pointToHit, label: 'pointToHit' });
  const isCapture = config.objective?.type === 'capture' || config.capture !== undefined;
  if (isCapture) {
    for (const mod of config.modifiers ?? []) {
      if (mod.type === 'gold') {
        for (const pt of mod.dots) targets.push({ point: pt, label: 'capture gold dot' });
      }
    }
  }
  return targets;
}

function checkTideTarget(
  target: TargetPoint,
  tide: TideModifier,
  config: LevelConfig,
  meta?: LevelMetadata,
): LevelValidationIssue | null {
  const { point, label } = target;
  const startsAt = tide.startsAtTurn ?? 1;
  const ring = Math.min(
    point.row,
    point.col,
    config.nbRow - 1 - point.row,
    config.nbCol - 1 - point.col,
  );
  const extinguishTurn = startsAt - 1 + (ring + 1) * tide.everyTurns;
  if (extinguishTurn <= 1) {
    return {
      rule: 'tideReachability',
      levelId: meta?.id,
      levelNumber: meta?.number,
      message: `Tide extinguishes ${label} at (${point.row},${point.col}) at turn ${extinguishTurn} before reachable`,
    };
  }
  return null;
}

export function checkTideReachability(
  config: LevelConfig,
  meta?: LevelMetadata,
): LevelValidationIssue[] {
  const tideMods = (config.modifiers ?? []).filter((m): m is TideModifier => m.type === 'tide');
  if (tideMods.length === 0) return [];
  const issues: LevelValidationIssue[] = [];
  const targets = collectTideTargets(config);
  for (const tide of tideMods) {
    for (const target of targets) {
      const issue = checkTideTarget(target, tide, config, meta);
      if (issue) issues.push(issue);
    }
  }
  return issues;
}

function isPuzzlePacing(config: LevelConfig, meta?: LevelMetadata): boolean {
  return (
    meta?.pacing === 'puzzle' ||
    meta?.rawConfig?.pacing === 'puzzle' ||
    (config as Record<string, unknown>).pacing === 'puzzle'
  );
}

export function checkPuzzleGreedy(
  config: LevelConfig,
  meta?: LevelMetadata,
): LevelValidationIssue | null {
  if (!isPuzzlePacing(config, meta)) return null;
  const solverRes = solvePuzzle(config);
  if (!solverRes.isPlayable) {
    return {
      rule: 'puzzleGreedy',
      levelId: meta?.id,
      levelNumber: meta?.number,
      message: 'Puzzle is unplayable: target cannot be reached',
    };
  }
  if (solverRes.optimum >= solverRes.greedyMoves) {
    return {
      rule: 'puzzleGreedy',
      levelId: meta?.id,
      levelNumber: meta?.number,
      message: `Puzzle optimum (${solverRes.optimum}) must be strictly less than greedy moves (${solverRes.greedyMoves})`,
    };
  }
  return null;
}

export function checkTurnTimerMode(
  config: LevelConfig,
  meta?: LevelMetadata,
): LevelValidationIssue | null {
  if (config.turnTimer === undefined || config.turnTimer <= 0 || config.mode === 'chronoTurn') {
    return null;
  }
  return {
    rule: 'turnTimerMode',
    levelId: meta?.id,
    levelNumber: meta?.number,
    message: `turnTimer (${config.turnTimer}s) requires mode "chronoTurn"`,
  };
}
