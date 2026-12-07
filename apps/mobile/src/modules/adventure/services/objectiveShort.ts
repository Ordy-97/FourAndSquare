import type { LevelConfig } from '@fourandsquare/game-core';
import { i18n } from '../../../shared/i18n/index.js';
import type { ObjectiveShortDescription } from '../model/types.js';
import { describeShortCustom } from './describeShortCustomObjectives.js';

function makeDesc(
  archetype: ObjectiveShortDescription['archetype'],
  key: string,
  params: Record<string, string | number>,
  fallback: string,
): ObjectiveShortDescription {
  return {
    archetype,
    translationKey: key,
    params,
    text: i18n.isInitialized ? i18n.t(key, params) : fallback,
  };
}

function describeShortPointToHit(config: LevelConfig): ObjectiveShortDescription | null {
  if (!config.pointToHit) return null;
  const p = { totalPoint: config.totalPoint };
  return makeDesc(
    'constraints',
    'adventure.objectivesShort.pointToHit',
    p,
    `Point doré · ${config.totalPoint} carrés`,
  );
}

function describeShortPuzzle(config: LevelConfig): ObjectiveShortDescription | null {
  if (!config.only && config.victoryCondition !== 'noConcede') return null;
  if (!config.preList || config.preList.length === 0) return null;
  const isBlock = config.victoryCondition === 'noConcede';
  const params: Record<string, string | number> = {
    totalPoint: config.totalPoint,
    coups: config.coups ?? 0,
  };
  const key = isBlock
    ? 'adventure.objectivesShort.puzzleBlock'
    : 'adventure.objectivesShort.puzzleEfficiency';
  const fallback = isBlock
    ? 'Sans concéder de point'
    : `${config.totalPoint} carrés · ${config.coups ?? 0} coups`;
  return makeDesc('puzzle', key, params, fallback);
}

function describeShortTimed(config: LevelConfig): ObjectiveShortDescription | null {
  if (config.totalTime > 0) {
    const params = { totalPoint: config.totalPoint, totalTime: config.totalTime };
    const fallback = `${config.totalPoint} carrés · ${config.totalTime} s`;
    return makeDesc('sprint', 'adventure.objectivesShort.sprint', params, fallback);
  }
  if (config.mode === 'chronoTurn') {
    const timer = config.turnTimer ?? 10;
    if (config.totalPoint <= 0) {
      return makeDesc(
        'precision',
        'adventure.objectivesShort.chronoTurnMaxSquares',
        { turnTimer: timer },
        `Plus de carrés · ${timer} s/tour`,
      );
    }
    const params = { totalPoint: config.totalPoint, turnTimer: timer };
    const fallback = `${config.totalPoint} carrés · ${timer} s/tour`;
    return makeDesc('precision', 'adventure.objectivesShort.chronoTurn', params, fallback);
  }
  return null;
}

function describeShortConstraint(config: LevelConfig): ObjectiveShortDescription | null {
  const p = { totalPoint: config.totalPoint };
  if (config.mode === 'fat' || config.victoryCondition === 'fat') {
    return makeDesc(
      'constraints',
      'adventure.objectivesShort.fat',
      p,
      `Ferme ${config.totalPoint} carrés avant l'IA`,
    );
  }
  if (config.inactiveDots && config.inactiveDots.length > 0) {
    return makeDesc(
      'constraints',
      'adventure.objectivesShort.obstacles',
      p,
      `Points bloqués · ${config.totalPoint} carrés`,
    );
  }
  if (config.victoryCondition === 'maxSquares') {
    return makeDesc(
      'constraints',
      'adventure.objectivesShort.maxSquares',
      { coups: config.coups ?? 0 },
      "Plus de carrés que l'IA",
    );
  }
  if (config.victoryCondition === 'noConcede') {
    return makeDesc(
      'constraints',
      'adventure.objectivesShort.noConcede',
      p,
      'Sans concéder de point',
    );
  }
  return null;
}

function describeShortSolo(config: LevelConfig): ObjectiveShortDescription {
  const hasCoups = config.coups !== undefined && config.coups > 0;
  const params: Record<string, string | number> = { totalPoint: config.totalPoint };
  if (config.coups !== undefined) params.coups = config.coups;
  const key = hasCoups ? 'adventure.objectivesShort.solo' : 'adventure.objectivesShort.soloFree';
  const fallback = hasCoups
    ? `${config.totalPoint} carrés · ${config.coups} coups`
    : `${config.totalPoint} carrés`;
  return makeDesc('solo', key, params, fallback);
}

export function describeObjectiveShort(config: LevelConfig): ObjectiveShortDescription {
  const result =
    describeShortCustom(config, makeDesc) ??
    describeShortPuzzle(config) ??
    describeShortPointToHit(config) ??
    describeShortTimed(config) ??
    (config.only ? describeShortSolo(config) : null) ??
    describeShortConstraint(config);
  if (result) return result;

  const params = { totalPoint: config.totalPoint };
  return makeDesc(
    'duel',
    'adventure.objectivesShort.duel',
    params,
    `Premier à ${config.totalPoint} carrés`,
  );
}
