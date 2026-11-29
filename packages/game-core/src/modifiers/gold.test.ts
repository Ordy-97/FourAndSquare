import { describe, it, expect } from 'vitest';
import { createPoint, parseLevelConfig } from '../index.js';
import { createGame, applyMove } from '../turn/index.js';
import { createSquare } from '../squares/index.js';
import {
  getGoldDots,
  isPointInSquare,
  squareContainsGoldDot,
  computeSquareScore,
  computeCapturedGold,
} from './gold.js';
import { resolveWinner } from '../endgame/winnerResolver.js';

describe('Gold Dot Mechanics and Capture Objective', () => {
  it('extracts gold dots from level config', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      modifiers: [
        {
          type: 'gold',
          dots: [
            { row: 1, col: 1 },
            { row: 2, col: 2 },
          ],
        },
      ],
    });
    const dots = getGoldDots(config);
    expect(dots).toHaveLength(2);
    expect(dots[0]).toEqual({ row: 1, col: 1 });
    expect(dots[1]).toEqual({ row: 2, col: 2 });
  });

  it('detects when a square contains a gold dot as corner or inside', () => {
    const sqCorner = createSquare(createPoint(1, 1), 1, 'player1');
    expect(isPointInSquare(sqCorner, createPoint(1, 1))).toBe(true);
    expect(isPointInSquare(sqCorner, createPoint(2, 2))).toBe(true);
    expect(isPointInSquare(sqCorner, createPoint(0, 0))).toBe(false);

    const sqInside = createSquare(createPoint(0, 0), 2, 'player1');
    expect(isPointInSquare(sqInside, createPoint(1, 1))).toBe(true);
    expect(isPointInSquare(sqInside, createPoint(3, 3))).toBe(false);
  });

  it('scores 2 points for a square containing a gold dot and 1 point otherwise', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      modifiers: [{ type: 'gold', dots: [{ row: 1, col: 1 }] }],
    });
    const sqWithGold = createSquare(createPoint(0, 0), 1, 'player1');
    const sqWithoutGold = createSquare(createPoint(2, 2), 1, 'player1');

    expect(squareContainsGoldDot(sqWithGold, getGoldDots(config))).toBe(true);
    expect(squareContainsGoldDot(sqWithoutGold, getGoldDots(config))).toBe(false);

    expect(computeSquareScore(sqWithGold, config)).toBe(2);
    expect(computeSquareScore(sqWithoutGold, config)).toBe(1);
  });

  it('awards 2 points to player score when closing a gold square via applyMove', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      totalPoint: 4,
      modifiers: [{ type: 'gold', dots: [{ row: 1, col: 1 }] }],
    });
    let state = createGame(config);
    state = applyMove(state, createPoint(0, 0)).state;
    state = applyMove(state, createPoint(0, 1)).state;
    state = applyMove(state, createPoint(1, 0)).state;
    const res = applyMove(state, createPoint(1, 1));

    expect(res.newSquares).toHaveLength(1);
    expect(res.state.scores.player1).toBe(2);
  });

  it('tracks captured gold dots and triggers victory on capture objective', () => {
    const config = parseLevelConfig({
      nbRow: 6,
      nbCol: 6,
      only: true,
      objective: { type: 'capture', goldCount: 1 },
      modifiers: [{ type: 'gold', dots: [{ row: 1, col: 1 }] }],
    });
    let state = createGame(config);
    state = applyMove(state, createPoint(0, 0)).state;
    state = applyMove(state, createPoint(0, 1)).state;
    state = applyMove(state, createPoint(1, 0)).state;
    const finalMove = applyMove(state, createPoint(1, 1));

    expect(finalMove.state.capturedGold?.player1).toHaveLength(1);
    expect(finalMove.state.endResult.isGameOver).toBe(true);
    expect(finalMove.state.endResult.isVictory).toBe(true);
    expect(finalMove.state.endResult.winner).toBe('player1');
  });

  it('does not allow opponent to steal a previously captured gold dot', () => {
    const goldDots = [createPoint(1, 1)];
    const sqP1 = createSquare(createPoint(0, 0), 1, 'player1');
    const sqP2 = createSquare(createPoint(0, 0), 2, 'player2');

    const captured = computeCapturedGold([sqP1, sqP2], goldDots);
    expect(captured.player1).toHaveLength(1);
    expect(captured.player2).toHaveLength(0);
  });

  it('resolves capture winner when player 2 leads or players draw', () => {
    const config = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      objective: { type: 'capture', goldCount: 2 },
      modifiers: [
        {
          type: 'gold',
          dots: [
            { row: 0, col: 0 },
            { row: 3, col: 3 },
          ],
        },
      ],
    });
    const sqP2 = createSquare(createPoint(0, 0), 1, 'player2');
    expect(resolveWinner({ player1: 0, player2: 1 }, config, undefined, [sqP2]).winner).toBe(
      'player2',
    );
    expect(resolveWinner({ player1: 0, player2: 0 }, config, undefined, []).winner).toBe('draw');

    const mixed = getGoldDots(
      parseLevelConfig({
        nbRow: 5,
        nbCol: 5,
        modifiers: [
          { type: 'ice', dots: [] },
          { type: 'gold', dots: [{ row: 1, col: 1 }] },
        ],
      }),
    );
    expect(mixed).toHaveLength(1);
  });
});
