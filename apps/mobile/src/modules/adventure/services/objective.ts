import type { LevelConfig } from '@fourandsquare/game-core';
import type { ObjectiveDescription } from '../model/types.js';

function describePuzzleObjective(config: LevelConfig): ObjectiveDescription | null {
  if (!config.preList || config.preList.length === 0) return null;
  const isBlock = config.victoryCondition === 'noConcede';
  const params: Record<string, string | number> = { totalPoint: config.totalPoint };
  if (config.coups !== undefined) {
    params.coups = config.coups;
  }
  return {
    archetype: 'puzzle',
    translationKey: isBlock
      ? 'adventure.objectives.puzzleBlock'
      : 'adventure.objectives.puzzleEfficiency',
    params,
  };
}

function describeTimedObjective(config: LevelConfig): ObjectiveDescription | null {
  if (config.totalTime > 0) {
    return {
      archetype: 'sprint',
      translationKey: 'adventure.objectives.sprint',
      params: { totalPoint: config.totalPoint, totalTime: config.totalTime },
    };
  }
  if (config.mode === 'chronoTurn') {
    return {
      archetype: 'precision',
      translationKey: 'adventure.objectives.chronoTurn',
      params: { totalPoint: config.totalPoint },
    };
  }
  return null;
}

function describeConstraintObjective(config: LevelConfig): ObjectiveDescription | null {
  if (config.mode === 'fat' || config.victoryCondition === 'fat') {
    return {
      archetype: 'constraints',
      translationKey: 'adventure.objectives.fat',
      params: { totalPoint: config.totalPoint },
    };
  }
  if (config.inactiveDots && config.inactiveDots.length > 0) {
    return {
      archetype: 'constraints',
      translationKey: 'adventure.objectives.obstacles',
      params: { totalPoint: config.totalPoint },
    };
  }
  if (config.coups !== undefined && config.coups > 0 && config.victoryCondition === 'maxSquares') {
    return {
      archetype: 'constraints',
      translationKey: 'adventure.objectives.endurance',
      params: { coups: config.coups },
    };
  }
  if (config.victoryCondition === 'noConcede') {
    return {
      archetype: 'constraints',
      translationKey: 'adventure.objectives.noConcede',
      params: { totalPoint: config.totalPoint },
    };
  }
  return null;
}

export function describeObjective(config: LevelConfig): ObjectiveDescription {
  if (config.only) {
    const hasCoups = config.coups !== undefined && config.coups > 0;
    const params: Record<string, string | number> = { totalPoint: config.totalPoint };
    if (config.coups !== undefined) {
      params.coups = config.coups;
    }
    return {
      archetype: 'solo',
      translationKey: hasCoups ? 'adventure.objectives.solo' : 'adventure.objectives.soloFree',
      params,
    };
  }

  return (
    describePuzzleObjective(config) ??
    describeTimedObjective(config) ??
    describeConstraintObjective(config) ?? {
      archetype: 'duel',
      translationKey: 'adventure.objectives.duel',
      params: { totalPoint: config.totalPoint },
    }
  );
}
