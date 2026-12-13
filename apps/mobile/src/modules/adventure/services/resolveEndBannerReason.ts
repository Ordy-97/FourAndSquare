import type { GameState } from '@fourandsquare/game-core';
import type { AdventureLevel } from '../model/types.js';
import type { AdventureDefeatReason } from './applyLevelResultTypes.js';
import { isLockPuzzleConfig } from './lockPuzzle.js';

export interface EndBannerMessage {
  readonly key: string;
  readonly params?: Readonly<Record<string, string | number>>;
}

export function resolveEndBannerReason(params: {
  readonly isVictory: boolean;
  readonly defeatReason?: AdventureDefeatReason;
  readonly gameState: GameState;
  readonly level: AdventureLevel;
}): EndBannerMessage {
  const { isVictory, defeatReason, gameState, level } = params;
  if (isVictory) return { key: 'adventure.play.endBanner.victoryTitle' };
  if (defeatReason === 'movesExceeded') return { key: 'adventure.play.endBanner.defeatMoves' };
  if (defeatReason === 'timeExceeded') return { key: 'adventure.play.endBanner.defeatTime' };
  if (level.config.victoryCondition === 'noConcede') {
    if (isLockPuzzleConfig(level.config))
      return { key: 'adventure.play.endBanner.defeatLockPuzzle' };
    return { key: 'adventure.play.endBanner.defeatConceded' };
  }
  const p1 = gameState.scores.player1;
  const p2 = gameState.scores.player2;
  if (level.config.victoryCondition === 'maxSquares') {
    return { key: 'adventure.play.endBanner.defeatMajority', params: { p1, p2 } };
  }
  if (p2 === 1) return { key: 'adventure.play.endBanner.defeatFirstSquare' };
  if (p2 > 1)
    return { key: 'adventure.play.endBanner.defeatOpponentSquares', params: { count: p2 } };
  return { key: 'adventure.play.endBanner.defeatDefault' };
}
