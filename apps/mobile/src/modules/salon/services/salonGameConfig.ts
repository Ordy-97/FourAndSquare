import type { GameMode, LevelConfigInput, VictoryCondition } from '@fourandsquare/game-core';
import { DEFAULT_FAT_TARGET, type SalonAiLevel, type SalonConfig } from '../model/index.js';

export function resolveSalonAiTier(level: SalonAiLevel): number {
  switch (level) {
    case 'beginner':
      return 0;
    case 'easy':
      return 3;
    case 'moyen':
      return 5;
    case 'hard':
      return 7;
  }
}

function resolveSalonMode(isFat: boolean, isChrono: boolean, targetScore: number): GameMode {
  if (isFat) return 'fat';
  if (isChrono) return 'chronoTurn';
  if (targetScore > 0) return 'targetScore';
  return 'normal';
}

function resolveVictoryCondition(isFat: boolean, targetScore: number): VictoryCondition {
  if (isFat) return 'fat';
  if (targetScore > 0) return 'targetScore';
  return 'maxSquares';
}

function resolveChronoSeconds(config: SalonConfig): number | undefined {
  if (config.matchType === 'local') {
    return config.localMode === 'chronoTurn' ? config.chronoSeconds : undefined;
  }
  return config.aiChronoSeconds ?? undefined;
}

export function buildSalonLevelConfig(config: SalonConfig): LevelConfigInput {
  const isLocal = config.matchType === 'local';
  const isFat = isLocal && config.localMode === 'fat';
  const chronoSec = resolveChronoSeconds(config);
  const isChrono = chronoSec !== undefined;
  const targetScore = isFat ? DEFAULT_FAT_TARGET : (config.targetScore ?? 0);
  const nbRow = config.gridRows ?? config.gridSize;
  const nbCol = config.gridCols ?? config.gridSize;

  return {
    nbRow,
    nbCol,
    ...(config.squareSizes ? { squareSizes: config.squareSizes } : {}),
    only: false,
    mode: resolveSalonMode(isFat, isChrono, targetScore),
    victoryCondition: resolveVictoryCondition(isFat, targetScore),
    totalPoint: targetScore,
    turnTimer: chronoSec,
    iaLevel: isLocal ? 0 : resolveSalonAiTier(config.aiLevel),
  };
}

function resolveAiLevelKey(level: SalonAiLevel): string {
  if (level === 'beginner') return 'lounge.aiBeginner';
  if (level === 'moyen') return 'lounge.aiMoyen';
  if (level === 'hard') return 'lounge.aiHard';
  return 'lounge.aiEasy';
}

function resolveLocalModeKey(mode: SalonConfig['localMode']): string {
  if (mode === 'fat') return 'lounge.modeFat';
  if (mode === 'chronoTurn') return 'lounge.modeChrono';
  return 'lounge.modeNormal';
}

export function describeSalonModeSummary(
  config: SalonConfig,
  t: (key: string, options?: Record<string, unknown>) => string,
): string {
  if (config.matchType === 'local') {
    return `${t('lounge.localDuel')} · ${t(resolveLocalModeKey(config.localMode))}`;
  }
  return `${t('lounge.soloAi')} · ${t(resolveAiLevelKey(config.aiLevel))}`;
}
