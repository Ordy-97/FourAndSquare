import type { LevelConfig } from '@fourandsquare/game-core';
import type { ObjectiveDescription } from '../model/types.js';
import { describeCustomObjectives } from './describeCustomObjectives.js';
import { isLockPuzzleConfig } from './lockPuzzle.js';

function hasGoldScoring(config: LevelConfig): boolean {
  const isCapture = config.objective?.type === 'capture' || config.capture !== undefined;
  return !isCapture && (config.modifiers ?? []).some((m) => m.type === 'gold');
}

function resolveEfficiencyObjectiveKey(config: LevelConfig): string {
  if (config.victoryCondition === 'noConcede') {
    return isLockPuzzleConfig(config)
      ? 'adventure.objectives.puzzleBlockLock'
      : 'adventure.objectives.puzzleBlock';
  }
  if (config.squareSizes?.points) return 'adventure.objectives.puzzleEfficiencyPoints';
  if (config.pointToHit) return 'adventure.objectives.pointToHitCoups';
  if (hasGoldScoring(config)) return 'adventure.objectives.puzzleEfficiencyGold';
  return 'adventure.objectives.puzzleEfficiency';
}

function describePuzzleObjective(config: LevelConfig): ObjectiveDescription | null {
  if (!config.only && config.victoryCondition !== 'noConcede') return null;
  if (!config.preList || config.preList.length === 0) return null;
  return {
    archetype: 'puzzle',
    translationKey: resolveEfficiencyObjectiveKey(config),
    params: {
      totalPoint: config.totalPoint,
      coups: config.coups ?? 0,
    },
  };
}

function describeTimedObjective(config: LevelConfig): ObjectiveDescription | null {
  if (config.totalTime > 0) {
    return {
      archetype: 'sprint',
      translationKey: hasGoldScoring(config)
        ? 'adventure.objectives.sprintGold'
        : 'adventure.objectives.sprint',
      params: { totalPoint: config.totalPoint, totalTime: config.totalTime },
    };
  }
  if (config.mode === 'chronoTurn') {
    const turnTimer = config.turnTimer ?? 10;
    if (config.totalPoint <= 0) {
      return {
        archetype: 'precision',
        translationKey: 'adventure.objectives.chronoTurnMaxSquares',
        params: { turnTimer },
      };
    }
    return {
      archetype: 'precision',
      translationKey: 'adventure.objectives.chronoTurn',
      params: { totalPoint: config.totalPoint, turnTimer },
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
  if (config.victoryCondition === 'maxSquares') {
    return {
      archetype: 'duel',
      translationKey: 'adventure.objectives.maxSquares',
      params: {},
    };
  }
  return null;
}

function describePointToHitObjective(config: LevelConfig): ObjectiveDescription | null {
  if (!config.pointToHit) return null;
  const hasCoups = config.coups !== undefined && config.coups > 0;
  return {
    archetype: 'constraints',
    translationKey: hasCoups
      ? 'adventure.objectives.pointToHitCoups'
      : 'adventure.objectives.pointToHit',
    params: {
      totalPoint: config.totalPoint,
      ...(hasCoups ? { coups: config.coups } : {}),
    },
  };
}

function describeSoloObjective(config: LevelConfig): ObjectiveDescription | null {
  if (!config.only) return null;
  const hasCoups = config.coups !== undefined && config.coups > 0;
  const params: Record<string, string | number> = { totalPoint: config.totalPoint };
  if (config.coups !== undefined) params.coups = config.coups;
  return {
    archetype: 'solo',
    translationKey: hasCoups ? 'adventure.objectives.solo' : 'adventure.objectives.soloFree',
    params,
  };
}

export function describeObjective(config: LevelConfig): ObjectiveDescription {
  return (
    describeCustomObjectives(config) ??
    describePuzzleObjective(config) ??
    describePointToHitObjective(config) ??
    describeTimedObjective(config) ??
    describeSoloObjective(config) ??
    describeConstraintObjective(config) ?? {
      archetype: 'duel',
      translationKey:
        config.totalPoint === 1 && !hasGoldScoring(config)
          ? 'adventure.objectives.duelOne'
          : hasGoldScoring(config)
            ? 'adventure.objectives.duelGold'
            : 'adventure.objectives.duel',
      params: { totalPoint: config.totalPoint },
    }
  );
}
