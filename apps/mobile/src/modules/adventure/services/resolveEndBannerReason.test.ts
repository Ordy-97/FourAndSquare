import { describe, expect, it } from 'vitest';
import { createGame, parseLevelConfig } from '@fourandsquare/game-core';
import chapter1Data from '../data/chapter-1.json';
import { adventureLevelSchema } from '../model/schema.js';
import { resolveEndBannerReason } from './resolveEndBannerReason.js';

const baseLevel = adventureLevelSchema.parse(chapter1Data.levels[1]);

describe('resolveEndBannerReason', () => {
  it('returns objective reached key on victory', () => {
    const state = createGame(baseLevel.config);
    expect(
      resolveEndBannerReason({
        isVictory: true,
        gameState: state,
        level: baseLevel,
      }),
    ).toEqual({ key: 'adventure.play.endBanner.victoryTitle' });
  });

  it('maps movesExceeded, timeExceeded, noConcede, and opponent square counts cleanly', () => {
    const baseState = createGame(baseLevel.config);
    expect(
      resolveEndBannerReason({
        isVictory: false,
        defeatReason: 'movesExceeded',
        gameState: baseState,
        level: baseLevel,
      }),
    ).toEqual({ key: 'adventure.play.endBanner.defeatMoves' });

    expect(
      resolveEndBannerReason({
        isVictory: false,
        defeatReason: 'timeExceeded',
        gameState: baseState,
        level: baseLevel,
      }),
    ).toEqual({ key: 'adventure.play.endBanner.defeatTime' });

    expect(
      resolveEndBannerReason({
        isVictory: false,
        defeatReason: 'opponentWon',
        gameState: { ...baseState, scores: { player1: 1, player2: 3 } },
        level: baseLevel,
      }),
    ).toEqual({ key: 'adventure.play.endBanner.defeatOpponentSquares', params: { count: 3 } });

    const noConcedeLevel = {
      ...baseLevel,
      config: parseLevelConfig({ ...baseLevel.config, victoryCondition: 'noConcede' }),
    };
    expect(
      resolveEndBannerReason({
        isVictory: false,
        defeatReason: 'opponentWon',
        gameState: baseState,
        level: noConcedeLevel,
      }),
    ).toEqual({ key: 'adventure.play.endBanner.defeatConceded' });

    const lockPuzzleLevel = {
      ...baseLevel,
      config: parseLevelConfig({
        ...baseLevel.config,
        totalPoint: 0,
        victoryCondition: 'noConcede',
        bonusPolicy: { allowed: ['hint', 'lock'], gifted: { lock: 2 } },
      }),
    };
    expect(
      resolveEndBannerReason({
        isVictory: false,
        defeatReason: 'lockRequired',
        gameState: baseState,
        level: lockPuzzleLevel,
      }),
    ).toEqual({ key: 'adventure.play.endBanner.defeatLockPuzzle' });
  });
});
