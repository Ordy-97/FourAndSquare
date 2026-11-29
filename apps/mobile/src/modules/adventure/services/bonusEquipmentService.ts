import type { BonusId, LevelConfig } from '@fourandsquare/game-core';
import { pityBonusOffer, type PityLevelContext } from '../../economy/index.js';
import type { AdventureLevel } from '../model/types.js';

const INTRO_BONUSES: Readonly<Record<number, BonusId>> = {
  23: 'hint',
  25: 'undo',
  27: 'hourglass',
  35: 'lock',
  44: 'replay',
};

const INTRO_AMOUNTS: Readonly<Record<number, Partial<Record<BonusId, number>>>> = {
  23: { hint: 3 },
  25: { undo: 2 },
  27: { hourglass: 2 },
  35: { lock: 2 },
  44: { replay: 1 },
};

export function isBonusAllowedForLevel(config: LevelConfig, bonusId: BonusId): boolean {
  if (config.bonusPolicy?.pure) return false;
  const allowed = config.bonusPolicy?.allowed;
  if (allowed === 'none') return false;
  if (Array.isArray(allowed)) return allowed.includes(bonusId);
  return true;
}

export function getIntroBonusForLevel(level: AdventureLevel): BonusId | null {
  if (level.config.bonusPolicy?.pure) return null;
  const gifted = level.config.bonusPolicy?.gifted;
  if (gifted) {
    const keys = Object.keys(gifted) as readonly BonusId[];
    const match = keys.find((k) => (gifted[k] ?? 0) > 0);
    if (match) return match;
  }
  return INTRO_BONUSES[level.number] ?? null;
}

export function getIntroGiftedForLevel(
  level: AdventureLevel,
): Partial<Record<BonusId, number>> | undefined {
  if (level.config.bonusPolicy?.gifted) {
    return level.config.bonusPolicy.gifted;
  }
  return INTRO_AMOUNTS[level.number];
}

function buildPityContext(level: AdventureLevel): PityLevelContext {
  return {
    levelId: level.id,
    archetype:
      level.config.mode === 'chronoTurn'
        ? 'chronoTurn'
        : level.config.mode === 'fat'
          ? 'fat'
          : level.pacing === 'puzzle'
            ? 'puzzle'
            : undefined,
    isPuzzle: level.pacing === 'puzzle',
    timerSeconds: level.config.totalTime,
    chronoTurnSeconds: level.config.turnTimer,
    aiStyle: level.config.aiStyle,
    moves: level.config.coups,
  };
}

export function getPityBonusForLevel(
  level: AdventureLevel,
  consecutiveFailures: number,
): BonusId | null {
  if (level.config.bonusPolicy?.pure || consecutiveFailures < 3) {
    return null;
  }
  return pityBonusOffer(buildPityContext(level), consecutiveFailures);
}
