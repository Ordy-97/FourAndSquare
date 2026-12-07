import type { LevelConfig } from '@fourandsquare/game-core';
import type { ObjectiveDescription } from '../model/types.js';

function describeCapture(config: LevelConfig): ObjectiveDescription | null {
  if (config.objective?.type !== 'capture' && !config.capture) return null;
  const goldCount =
    config.objective?.type === 'capture'
      ? config.objective.goldCount
      : (config.capture?.goldCount ?? 1);
  return {
    archetype: 'constraints',
    translationKey: 'adventure.objectives.capture',
    params: { goldCount },
  };
}

function resolveShapeObjectiveKey(isTilted: boolean, hasExtraTotal: boolean): string {
  if (!isTilted) return 'adventure.objectives.shapeSize3';
  return hasExtraTotal
    ? 'adventure.objectives.shapeTiltedWithTotal'
    : 'adventure.objectives.shapeTilted';
}

function extractShapeInfo(config: LevelConfig) {
  const shapeObj = config.objective?.type === 'shape' ? config.objective : config.shape;
  if (!shapeObj) return null;
  const count = shapeObj.count ?? 1;
  return {
    isTilted: shapeObj.shape === 'tilted',
    count,
    hasExtraTotal: shapeObj.shape === 'tilted' && config.totalPoint > count,
  };
}

function describeShape(config: LevelConfig): ObjectiveDescription | null {
  const info = extractShapeInfo(config);
  if (!info) return null;
  return {
    archetype: 'constraints',
    translationKey: resolveShapeObjectiveKey(info.isTilted, info.hasExtraTotal),
    params: info.hasExtraTotal
      ? { count: info.count, totalPoint: config.totalPoint }
      : { count: info.count },
  };
}

function describeDoubleSquare(config: LevelConfig): ObjectiveDescription | null {
  if (config.objective?.type !== 'doubleSquare' && !config.doubleSquare) return null;
  const count =
    config.objective?.type === 'doubleSquare'
      ? config.objective.count
      : (config.doubleSquare?.count ?? 1);
  return {
    archetype: 'constraints',
    translationKey: 'adventure.objectives.doubleSquare',
    params: { count },
  };
}

function describeSurvive(config: LevelConfig): ObjectiveDescription | null {
  if (config.objective?.type !== 'survive' && !config.survive) return null;
  const turns =
    config.objective?.type === 'survive' ? config.objective.turns : (config.survive?.turns ?? 1);
  return {
    archetype: 'constraints',
    translationKey: 'adventure.objectives.survive',
    params: { turns },
  };
}

export function describeCustomObjectives(config: LevelConfig): ObjectiveDescription | null {
  return (
    describeCapture(config) ??
    describeShape(config) ??
    describeDoubleSquare(config) ??
    describeSurvive(config)
  );
}
