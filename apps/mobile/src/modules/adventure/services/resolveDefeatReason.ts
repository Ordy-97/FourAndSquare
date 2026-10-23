import type { GameEndResult } from '@fourandsquare/game-core';
import type { AdventureDefeatReason } from './applyLevelResultTypes.js';

export function resolveDefeatReason(
  surrender?: boolean,
  endResult?: GameEndResult,
  fallback?: AdventureDefeatReason,
): AdventureDefeatReason {
  if (surrender) return 'surrender';
  if (endResult?.reason === 'movesExhausted') return 'movesExceeded';
  if (endResult?.reason === 'timeExhausted') return 'timeExceeded';
  return fallback ?? 'opponentWon';
}
