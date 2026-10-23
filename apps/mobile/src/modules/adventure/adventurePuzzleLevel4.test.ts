import { describe, expect, it } from 'vitest';
import { applyMove, createGame, createPoint } from '@fourandsquare/game-core';
import chapter1Data from './data/chapter-1.json';
import { adventureLevelSchema } from './model/schema.js';
import { applyLevelResult } from './services/applyLevelResult.js';

describe('Level 4: Blocking Puzzle Unit Tests', () => {
  const rawLevel4 = chapter1Data.levels.find((l) => l.number === 4);
  if (!rawLevel4) throw new Error('Missing level 4 in chapter-1.json');
  const level4 = adventureLevelSchema.parse(rawLevel4);

  const baseEconomy = {
    xp: 60,
    coins: 200,
    lives: 5,
    lastLifeLostTimestamp: null,
    completedLevels: {},
    winStreak: 1,
    arenaUnlockSeen: false,
  };

  it('level 4 has coups = 1 and consumesLife = false', () => {
    expect(level4.config.coups).toBe(1);
    expect(level4.consumesLife).toBe(false);
    expect(level4.config.victoryCondition).toBe('noConcede');
  });

  it('wins puzzle when player1 plays the blocking move at (1,1)', () => {
    const game = createGame(level4.config);
    const winRes = applyMove(game, createPoint(1, 1));

    expect(winRes.state.movesCount).toBe(1);
    expect(winRes.state.endResult.isGameOver).toBe(true);
    expect(winRes.state.endResult.isVictory).toBe(true);
    expect(winRes.state.endResult.winner).toBe('player1');

    const econResult = applyLevelResult({
      attemptId: 'att-lvl4-win',
      levelNumber: 4,
      levelConfig: level4.config,
      consumesLife: level4.consumesLife,
      movesCount: winRes.state.movesCount,
      isVictory: true,
      previousEconomy: baseEconomy,
      nowMs: 1000000,
      processedAttempts: new Set(),
    });

    expect(econResult.isVictory).toBe(true);
    expect(econResult.starsEarned).toBe(3);
    expect(econResult.lifeLost).toBe(false);
    expect(econResult.nextEconomy.lives).toBe(5);
    expect(econResult.nextEconomy.winStreak).toBe(2);
  });

  it('loses puzzle without losing life when playing anywhere other than (1,1)', () => {
    const game = createGame(level4.config);
    // Blunder: player1 plays (2,2) instead of blocking at (1,1)
    const blunderRes = applyMove(game, createPoint(2, 2));

    expect(blunderRes.state.movesCount).toBe(1);
    expect(blunderRes.state.endResult.isGameOver).toBe(true);
    expect(blunderRes.state.endResult.isVictory).toBe(false);
    expect(blunderRes.state.endResult.winner).toBe('player2');

    const econResult = applyLevelResult({
      attemptId: 'att-lvl4-lose',
      levelNumber: 4,
      levelConfig: level4.config,
      consumesLife: level4.consumesLife,
      movesCount: blunderRes.state.movesCount,
      isVictory: false,
      endResult: blunderRes.state.endResult,
      previousEconomy: baseEconomy,
      nowMs: 1000000,
      processedAttempts: new Set(),
    });

    expect(econResult.isVictory).toBe(false);
    expect(econResult.lifeLost).toBe(false);
    expect(econResult.nextEconomy.lives).toBe(5);
    expect(econResult.nextEconomy.winStreak).toBe(0);
  });
});
