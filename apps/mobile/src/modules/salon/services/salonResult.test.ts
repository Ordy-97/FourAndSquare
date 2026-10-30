import { describe, expect, it } from 'vitest';
import { parseLevelConfig } from '@fourandsquare/game-core';
import type { GameState } from '@fourandsquare/game-core';
import { DEFAULT_SALON_CONFIG, type SalonConfig } from '../model/index.js';
import { resolveSalonEndSummary } from './salonResult.js';

function createMockState(winner: 'player1' | 'player2' | 'draw' | null, p1 = 2, p2 = 1): GameState {
  const config = parseLevelConfig({ nbRow: 5, nbCol: 5 });
  return {
    config,
    scores: { player1: p1, player2: p2 },
    endResult: { isGameOver: true, winner, isVictory: winner === 'player1' },
    activePlayer: 'player1',
    movesCount: 10,
    grid: { nbRow: 5, nbCol: 5, cells: [] },
    completedSquares: [],
  };
}

describe('salonResult', () => {
  const t = (k: string) => k;

  it('resolves local player 1 victory with custom name', () => {
    const state = createMockState('player1', 3, 1);
    const config: SalonConfig = { ...DEFAULT_SALON_CONFIG, player1Name: 'Alice' };
    const summary = resolveSalonEndSummary(state, config, t);
    expect(summary.title).toBe('Alice gagne !');
    expect(summary.player1Name).toBe('Alice');
    expect(summary.isVictory).toBe(true);
    expect(summary.isDraw).toBe(false);
  });

  it('resolves local player 2 victory with custom name', () => {
    const state = createMockState('player2', 1, 3);
    const config: SalonConfig = { ...DEFAULT_SALON_CONFIG, player2Name: 'Bob' };
    const summary = resolveSalonEndSummary(state, config, t);
    expect(summary.title).toBe('Bob gagne !');
    expect(summary.opponentName).toBe('Bob');
    expect(summary.isVictory).toBe(false);
  });

  it('resolves AI victory and defeat', () => {
    const defeatState = createMockState('player2', 1, 3);
    const aiConfig: SalonConfig = { ...DEFAULT_SALON_CONFIG, matchType: 'ai' };
    const defeatSummary = resolveSalonEndSummary(defeatState, aiConfig, t);
    expect(defeatSummary.title).toBe('lounge.winnerAi');
    expect(defeatSummary.opponentName).toBe('IA');

    const victoryState = createMockState('player1', 3, 1);
    const victorySummary = resolveSalonEndSummary(victoryState, aiConfig, t);
    expect(victorySummary.title).toBe('lounge.winnerYou');
  });

  it('resolves draw', () => {
    const drawState = createMockState('draw', 2, 2);
    const summary = resolveSalonEndSummary(drawState, DEFAULT_SALON_CONFIG, t);
    expect(summary.title).toBe('lounge.draw');
    expect(summary.isDraw).toBe(true);
  });
});
