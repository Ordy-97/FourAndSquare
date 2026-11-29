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

function describeShape(config: LevelConfig): ObjectiveDescription | null {
  if (config.objective?.type !== 'shape' && !config.shape) return null;
  const shapeObj = config.objective?.type === 'shape' ? config.objective : config.shape;
  const isTilted = shapeObj?.shape === 'tilted';
  return {
    archetype: 'constraints',
    translationKey: isTilted
      ? 'adventure.objectives.shapeTilted'
      : 'adventure.objectives.shapeSize3',
    params: { count: shapeObj?.count ?? 1 },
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
