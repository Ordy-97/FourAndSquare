import { describe, expect, it } from 'vitest';
import type { Square } from '@fourandsquare/game-core';
import type { GameSessionEvent } from './types.js';
import { computeComboChain } from './comboChain.js';

const mockSquare: Square = {
  key: '0,0-1,1',
  topLeft: { row: 0, col: 0 },
  size: 1,
  corners: [
    { row: 0, col: 0 },
    { row: 0, col: 1 },
    { row: 1, col: 1 },
    { row: 1, col: 0 },
  ],
  completedBy: 'player1',
};

function createMove(
  player: 'player1' | 'player2',
  controller: 'human' | 'ai',
  formsSquare = false,
  combo = 1,
): GameSessionEvent[] {
  const events: GameSessionEvent[] = [
    { type: 'stonePlaced', player, controller, point: { row: 0, col: 0 } },
  ];
  if (formsSquare) {
    events.push({
      type: 'squareFormed',
      player,
      controller,
      square: mockSquare,
      comboCount: combo,
    });
  }
  return events;
}

describe('computeComboChain', () => {
  it('returns 0 for empty event array or non-square last move', () => {
    expect(computeComboChain([])).toBe(0);
    expect(computeComboChain(createMove('player1', 'human', false))).toBe(0);
  });

  it('returns 1 if only one move formed a square', () => {
    expect(computeComboChain(createMove('player1', 'human', true, 1))).toBe(1);
  });

  it('returns 2 when two consecutive human moves form squares', () => {
    const events: GameSessionEvent[] = [
      ...createMove('player1', 'human', true, 1),
      { type: 'bonusTurn', player: 'player1', controller: 'human' },
      ...createMove('player1', 'human', true, 2),
    ];
    expect(computeComboChain(events)).toBe(2);
  });

  it('returns 3 when three consecutive human moves form squares', () => {
    const events: GameSessionEvent[] = [
      ...createMove('player1', 'human', true, 1),
      ...createMove('player1', 'human', true, 2),
      ...createMove('player1', 'human', true, 3),
    ];
    expect(computeComboChain(events)).toBe(3);
  });

  it('returns 1 if a previous streak was interrupted by a move with no squares', () => {
    const events: GameSessionEvent[] = [
      ...createMove('player1', 'human', true, 1),
      ...createMove('player1', 'human', false),
      ...createMove('player1', 'human', true, 1),
    ];
    expect(computeComboChain(events)).toBe(1);
  });

  it('returns 0 for AI moves even if they form consecutive squares', () => {
    const events: GameSessionEvent[] = [
      ...createMove('player2', 'ai', true, 1),
      ...createMove('player2', 'ai', true, 2),
    ];
    expect(computeComboChain(events)).toBe(0);
  });

  it('supports shorthand squareFormed events without stonePlaced', () => {
    const events: GameSessionEvent[] = [
      {
        type: 'squareFormed',
        player: 'player1',
        controller: 'human',
        square: mockSquare,
        comboCount: 1,
      },
      {
        type: 'squareFormed',
        player: 'player1',
        controller: 'human',
        square: mockSquare,
        comboCount: 2,
      },
    ];
    expect(computeComboChain(events)).toBe(2);
  });
});
