import type { LevelConfig } from '@fourandsquare/game-core';
import type { ObjectiveShortDescription } from '../model/types.js';
import { isLockPuzzleConfig } from './lockPuzzle.js';

type MakeDescFn = (
  archetype: ObjectiveShortDescription['archetype'],
  key: string,
  params: Record<string, string | number>,
  fallback: string,
) => ObjectiveShortDescription;

export function hasGoldScoring(config: LevelConfig): boolean {
  const isCapture = config.objective?.type === 'capture' || config.capture !== undefined;
  return !isCapture && (config.modifiers ?? []).some((m) => m.type === 'gold');
}

function resolvePuzzleKeyAndFallback(
  isBlock: boolean,
  isGold: boolean,
  config: LevelConfig,
): { key: string; fallback: string } {
  if (isBlock) {
    return isLockPuzzleConfig(config)
      ? {
          key: 'adventure.objectivesShort.puzzleBlockLock',
          fallback: 'Verrou + bloque : 2 menaces',
        }
      : { key: 'adventure.objectivesShort.puzzleBlock', fallback: 'Sans concéder de point' };
  }
  if (isGold) {
    return {
      key: 'adventure.objectivesShort.puzzleEfficiencyGold',
      fallback: `${config.totalPoint} pts (doré) · ${config.coups ?? 0} coups`,
    };
  }
  return {
    key: 'adventure.objectivesShort.puzzleEfficiency',
    fallback: `${config.totalPoint} carrés · ${config.coups ?? 0} coups`,
  };
}

export function describeShortPuzzle(
  config: LevelConfig,
  makeDesc: MakeDescFn,
): ObjectiveShortDescription | null {
  if (!config.only && config.victoryCondition !== 'noConcede') return null;
  if (!config.preList || config.preList.length === 0) return null;
  const isBlock = config.victoryCondition === 'noConcede';
  const { key, fallback } = resolvePuzzleKeyAndFallback(isBlock, hasGoldScoring(config), config);
  return makeDesc(
    'puzzle',
    key,
    { totalPoint: config.totalPoint, coups: config.coups ?? 0 },
    fallback,
  );
}
