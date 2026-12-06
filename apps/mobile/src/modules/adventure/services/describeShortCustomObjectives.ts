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

function resolveShortShapeMeta(
  isTilted: boolean,
  hasExtraTotal: boolean,
  totalPoint: number,
): { readonly key: string; readonly fallback: string } {
  if (!isTilted) {
    return { key: 'adventure.objectivesShort.shapeSize3', fallback: 'Grand carré (côté 3)' };
  }
  if (hasExtraTotal) {
    return {
      key: 'adventure.objectivesShort.shapeTiltedWithTotal',
      fallback: `${totalPoint} carrés (dont 1 incliné)`,
    };
  }
  return { key: 'adventure.objectivesShort.shapeTilted', fallback: 'Carré incliné' };
}

function describeShortShape(
  config: LevelConfig,
  makeDesc: DescFactory,
): ObjectiveShortDescription | null {
  const shape = getShapeData(config);
  if (!shape) return null;
  const isTilted = shape.shape === 'tilted';
  const count = shape.count ?? 1;
  const hasExtraTotal = isTilted && config.totalPoint > count;
  const meta = resolveShortShapeMeta(isTilted, hasExtraTotal, config.totalPoint);
  const params: Record<string, string | number> = hasExtraTotal
    ? { count, totalPoint: config.totalPoint }
    : { count };
  return makeDesc('constraints', meta.key, params, meta.fallback);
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
