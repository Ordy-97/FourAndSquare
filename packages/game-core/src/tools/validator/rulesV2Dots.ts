import type { LevelConfig } from '../../config/index.js';
import type { Point } from '../../grid/index.js';
import { isPointInBounds, pointToKey } from '../../grid/index.js';
import type { LevelMetadata, LevelValidationIssue } from './types.js';

interface LocatedPoint {
  point: Point;
  source: string;
}

function collectModifierPoints(modifiers: LevelConfig['modifiers']): LocatedPoint[] {
  const points: LocatedPoint[] = [];
  if (!modifiers) return points;
  for (const mod of modifiers) {
    if ('dots' in mod && Array.isArray(mod.dots)) {
      for (const d of mod.dots) points.push({ point: d, source: mod.type });
    }
  }
  return points;
}

function collectGridPoints(config: LevelConfig): LocatedPoint[] {
  const points: LocatedPoint[] = [];
  if (config.inactiveDots) {
    for (const p of config.inactiveDots) points.push({ point: p, source: 'inactiveDots' });
  }
  if (config.preList) {
    for (const pre of config.preList) points.push({ point: pre.point, source: 'preList' });
  }
  if (config.pointToHit) points.push({ point: config.pointToHit, source: 'pointToHit' });
  points.push(...collectModifierPoints(config.modifiers));
  return points;
}

export function checkPointsInGrid(
  config: LevelConfig,
  meta?: LevelMetadata,
): LevelValidationIssue[] {
  const issues: LevelValidationIssue[] = [];
  const { nbRow, nbCol } = config;
  for (const item of collectGridPoints(config)) {
    if (!isPointInBounds(item.point, nbRow, nbCol)) {
      issues.push({
        rule: 'pointsInGrid',
        levelId: meta?.id,
        levelNumber: meta?.number,
        message: `Point (${item.point.row},${item.point.col}) in ${item.source} is outside bounds (${nbRow}x${nbCol})`,
      });
    }
  }
  return issues;
}

export function checkDotsOverlap(
  config: LevelConfig,
  meta?: LevelMetadata,
): LevelValidationIssue[] {
  const seen = new Map<string, string>();
  const issues: LevelValidationIssue[] = [];
  for (const item of collectGridPoints(config)) {
    const key = pointToKey(item.point);
    const existing = seen.get(key);
    if (existing) {
      issues.push({
        rule: 'dotsOverlap',
        levelId: meta?.id,
        levelNumber: meta?.number,
        message: `Overlapping point (${item.point.row},${item.point.col}) between '${existing}' and '${item.source}'`,
      });
    } else {
      seen.set(key, item.source);
    }
  }
  return issues;
}

export function checkPureForbidsGifted(
  config: LevelConfig,
  meta?: LevelMetadata,
): LevelValidationIssue | null {
  if (!config.bonusPolicy?.pure) return null;
  const gifted = config.bonusPolicy.gifted as Record<string, unknown> | unknown[] | undefined;
  if (!gifted) return null;
  const hasGifted = Array.isArray(gifted)
    ? gifted.length > 0
    : Object.values(gifted).some((count) => count !== undefined && Number(count) > 0);
  if (!hasGifted) return null;
  return {
    rule: 'pureForbidsGifted',
    levelId: meta?.id,
    levelNumber: meta?.number,
    message: 'A level with pure: true cannot have gifted bonuses',
  };
}
