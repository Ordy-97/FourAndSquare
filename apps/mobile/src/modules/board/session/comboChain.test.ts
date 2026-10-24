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

describe('computeComboChain', () => {
  it('returns 0 for empty event array', () => {
    expect(computeComboChain([])).toBe(0);
  });

  it('returns 0 if the last move did not form any square', () => {
    const events: GameSessionEvent[] = [
      {
        type: 'stonePlaced',
        player: 'player1',
        controller: 'human',
        point: { row: 0, col: 0 },
      },
    ];
    expect(computeComboChain(events)).toBe(0);
  });

  it('returns 1 if only one move formed a square (no streak yet)', () => {
    const events: GameSessionEvent[] = [
      {
        type: 'stonePlaced',
        player: 'player1',
        controller: 'human',
        point: { row: 0, col: 0 },
      },
      {
        type: 'squareFormed',
        player: 'player1',
        controller: 'human',
        square: mockSquare,
        comboCount: 1,
      },
    ];
    expect(computeComboChain(events)).toBe(1);
  });

  it('returns 2 when two consecutive human moves form squares (Combo x2)', () => {
    const events: GameSessionEvent[] = [
      {
        type: 'stonePlaced',
        player: 'player1',
        controller: 'human',
        point: { row: 0, col: 0 },
      },
      {
        type: 'squareFormed',
        player: 'player1',
        controller: 'human',
        square: mockSquare,
        comboCount: 1,
      },
      { type: 'bonusTurn', player: 'player1', controller: 'human' },
      {
        type: 'stonePlaced',
        player: 'player1',
        controller: 'human',
        point: { row: 1, col: 1 },
      },
      {
        type: 'squareFormed',
        player: 'player1',
        controller: 'human',
        square: { ...mockSquare, key: '1,1-2,2' },
        comboCount: 2,
      },
    ];
    expect(computeComboChain(events)).toBe(2);
  });

  it('returns 3 when three consecutive human moves form squares (Combo x3)', () => {
    const events: GameSessionEvent[] = [
      { type: 'stonePlaced', player: 'player1', controller: 'human', point: { row: 0, col: 0 } },
      {
        type: 'squareFormed',
        player: 'player1',
        controller: 'human',
        square: mockSquare,
        comboCount: 1,
      },
      { type: 'stonePlaced', player: 'player1', controller: 'human', point: { row: 1, col: 1 } },
      {
        type: 'squareFormed',
        player: 'player1',
        controller: 'human',
        square: mockSquare,
        comboCount: 2,
      },
      { type: 'stonePlaced', player: 'player1', controller: 'human', point: { row: 2, col: 2 } },
      {
        type: 'squareFormed',
        player: 'player1',
        controller: 'human',
        square: mockSquare,
        comboCount: 3,
      },
    ];
    expect(computeComboChain(events)).toBe(3);
  });

  it('returns 1 if a previous streak was interrupted by a move with no squares', () => {
    const events: GameSessionEvent[] = [
      { type: 'stonePlaced', player: 'player1', controller: 'human', point: { row: 0, col: 0 } },
      {
        type: 'squareFormed',
        player: 'player1',
        controller: 'human',
        square: mockSquare,
        comboCount: 1,
      },
      { type: 'stonePlaced', player: 'player1', controller: 'human', point: { row: 1, col: 1 } },
      // no square here
      { type: 'stonePlaced', player: 'player1', controller: 'human', point: { row: 2, col: 2 } },
      {
        type: 'squareFormed',
        player: 'player1',
        controller: 'human',
        square: mockSquare,
        comboCount: 1,
      },
    ];
    expect(computeComboChain(events)).toBe(1);
  });

  it('returns 0 for AI moves even if they form consecutive squares', () => {
    const events: GameSessionEvent[] = [
      { type: 'stonePlaced', player: 'player2', controller: 'ai', point: { row: 0, col: 0 } },
      {
        type: 'squareFormed',
        player: 'player2',
        controller: 'ai',
        square: mockSquare,
        comboCount: 1,
      },
      { type: 'stonePlaced', player: 'player2', controller: 'ai', point: { row: 1, col: 1 } },
      {
        type: 'squareFormed',
        player: 'player2',
        controller: 'ai',
        square: mockSquare,
        comboCount: 2,
      },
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
