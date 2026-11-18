import type { LevelConfig } from '@fourandsquare/game-core';
import type { ObjectiveShortDescription } from '../model/types.js';

type DescFactory = (
  archetype: ObjectiveShortDescription['archetype'],
  key: string,
  params: Record<string, string | number>,
  fallback: string,
) => ObjectiveShortDescription;

function describeShortCapture(
  config: LevelConfig,
  makeDesc: DescFactory,
): ObjectiveShortDescription | null {
  const isCapture = config.objective?.type === 'capture' || config.capture !== undefined;
  if (!isCapture) return null;
  const count =
    config.objective?.type === 'capture'
      ? config.objective.goldCount
      : (config.capture?.goldCount ?? 1);
  return makeDesc(
    'constraints',
    'adventure.objectivesShort.capture',
    { goldCount: count },
    `${count} dorés à capturer`,
  );
}

function getShapeData(config: LevelConfig) {
  if (config.objective && config.objective.type === 'shape') return config.objective;
  return config.shape ?? null;
}

function describeShortShape(
  config: LevelConfig,
  makeDesc: DescFactory,
): ObjectiveShortDescription | null {
  const shape = getShapeData(config);
  if (!shape) return null;
  const isTilted = shape.shape === 'tilted';
  const key = isTilted
    ? 'adventure.objectivesShort.shapeTilted'
    : 'adventure.objectivesShort.shapeSize3';
  return makeDesc(
    'constraints',
    key,
    { count: shape.count ?? 1 },
    isTilted ? 'Carré incliné' : 'Grand carré (côté 3)',
  );
}

function describeShortDoubleSquare(
  config: LevelConfig,
  makeDesc: DescFactory,
): ObjectiveShortDescription | null {
  const hasDouble = config.objective?.type === 'doubleSquare' || config.doubleSquare !== undefined;
  if (!hasDouble) return null;
  const count =
    config.objective?.type === 'doubleSquare'
      ? config.objective.count
      : (config.doubleSquare?.count ?? 1);
  return makeDesc(
    'constraints',
    'adventure.objectivesShort.doubleSquare',
    { count },
    'Double carré',
  );
}

function describeShortSurvive(
  config: LevelConfig,
  makeDesc: DescFactory,
): ObjectiveShortDescription | null {
  const hasSurvive = config.objective?.type === 'survive' || config.survive !== undefined;
  if (!hasSurvive) return null;
  const turns =
    config.objective?.type === 'survive' ? config.objective.turns : (config.survive?.turns ?? 1);
  return makeDesc(
    'constraints',
    'adventure.objectivesShort.survive',
    { turns },
    `Survivez ${turns} tours`,
  );
}

export function describeShortCustom(
  config: LevelConfig,
  makeDesc: DescFactory,
): ObjectiveShortDescription | null {
  return (
    describeShortCapture(config, makeDesc) ??
    describeShortShape(config, makeDesc) ??
    describeShortDoubleSquare(config, makeDesc) ??
    describeShortSurvive(config, makeDesc)
  );
}
