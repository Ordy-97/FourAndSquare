import { describe, expect, it } from 'vitest';
import { createPoint } from '../grid/index.js';
import { createGame, applyMove } from '../turn/index.js';
import { isSquareMatchingShape, isTiltedAllowed } from './detection.js';
import { createTiltedSquare, isPointInSquare } from './squareUtils.js';

describe('Shape Objective (Tilted and Size3 Squares)', () => {
  it('correctly identifies when tilted squares are allowed', () => {
    expect(isTiltedAllowed()).toBe(false);
    expect(isTiltedAllowed({ nbRow: 6, nbCol: 6, only: false } as never)).toBe(false);
    expect(
      isTiltedAllowed({
        nbRow: 6,
        nbCol: 6,
        only: false,
        shape: { shape: 'tilted', count: 1 },
      } as never),
    ).toBe(true);
    expect(
      isTiltedAllowed({
        nbRow: 6,
        nbCol: 6,
        only: false,
        objective: { type: 'shape', shape: 'tilted', count: 1 },
      } as never),
    ).toBe(true);
  });

  it('detects tilted squares when allowTilted is true', () => {
    const config = {
      nbRow: 6,
      nbCol: 6,
      allowTilted: true,
      preList: [
        { point: createPoint(0, 1), player: 'player1' as const },
        { point: createPoint(1, 2), player: 'player1' as const },
        { point: createPoint(2, 1), player: 'player1' as const },
      ],
    };
    const game = createGame(config);
    const res = applyMove(game, createPoint(1, 0));
    expect(res.newSquares).toHaveLength(1);
    const sq = res.newSquares[0];
    expect(sq).toBeDefined();
    if (sq) {
      expect(sq.isTilted).toBe(true);
      expect(sq.key).toContain('tilted:');
      expect(isSquareMatchingShape(sq, 'tilted')).toBe(true);
      expect(isSquareMatchingShape(sq, 'size3')).toBe(false);
    }
  });

  it('triggers victory on tilted shape objective', () => {
    const config = {
      nbRow: 6,
      nbCol: 6,
      only: true,
      shape: { shape: 'tilted' as const, count: 1 },
      preList: [
        { point: createPoint(0, 2), player: 'player1' as const },
        { point: createPoint(1, 4), player: 'player1' as const },
        { point: createPoint(3, 3), player: 'player1' as const },
      ],
    };
    const game = createGame(config);
    const res = applyMove(game, createPoint(2, 1));
    expect(res.state.endResult.isGameOver).toBe(true);
    expect(res.state.endResult.winner).toBe('player1');
    expect(res.state.endResult.isVictory).toBe(true);
  });

  it('triggers victory on size3 square objective', () => {
    const config = {
      nbRow: 7,
      nbCol: 7,
      only: true,
      shape: { shape: 'size3' as const, count: 1 },
      preList: [
        { point: createPoint(0, 0), player: 'player1' as const },
        { point: createPoint(0, 3), player: 'player1' as const },
        { point: createPoint(3, 0), player: 'player1' as const },
      ],
    };
    const game = createGame(config);
    const res = applyMove(game, createPoint(3, 3));
    expect(res.newSquares).toHaveLength(1);
    const sq = res.newSquares[0];
    expect(sq && isSquareMatchingShape(sq, 'size3')).toBe(true);
    expect(res.state.endResult.isGameOver).toBe(true);
    expect(res.state.endResult.winner).toBe('player1');
  });

  it('checks point in tilted square geometry', () => {
    const sq = createTiltedSquare(createPoint(0, 1), 1, 1, 'player1');
    expect(isPointInSquare(sq, createPoint(1, 1))).toBe(true);
    expect(isPointInSquare(sq, createPoint(0, 1))).toBe(true);
    expect(isPointInSquare(sq, createPoint(0, 0))).toBe(false);
  });

  it('handles opponent winning shape objective in duel', () => {
    const config = {
      nbRow: 6,
      nbCol: 6,
      only: false,
      shape: { shape: 'tilted' as const, count: 1 },
      preList: [
        { point: createPoint(0, 1), player: 'player2' as const },
        { point: createPoint(1, 2), player: 'player2' as const },
        { point: createPoint(2, 1), player: 'player2' as const },
      ],
    };
    const game = createGame(config);
    const p1 = applyMove(game, createPoint(5, 5));
    const p2 = applyMove(p1.state, createPoint(1, 0));
    expect(p2.state.endResult.isGameOver).toBe(true);
    expect(p2.state.endResult.winner).toBe('player2');
  });

  it('resolves failure when solo shape objective runs out of moves', () => {
    const config = {
      nbRow: 6,
      nbCol: 6,
      only: true,
      coups: 1,
      shape: { shape: 'tilted' as const, count: 1 },
    };
    const game = createGame(config);
    const res = applyMove(game, createPoint(0, 0));
    expect(res.state.endResult.isGameOver).toBe(true);
    expect(res.state.endResult.winner).toBeNull();
  });

  it('triggers opponent victory with custom objective format in duel', () => {
    const config = {
      nbRow: 6,
      nbCol: 6,
      only: false,
      objective: { type: 'shape' as const, shape: 'tilted' as const, count: 1 },
      preList: [
        { point: createPoint(0, 1), player: 'player2' as const },
        { point: createPoint(1, 2), player: 'player2' as const },
        { point: createPoint(2, 1), player: 'player2' as const },
      ],
    };
    const game = createGame(config);
    const p1 = applyMove(game, createPoint(5, 5));
    const p2 = applyMove(p1.state, createPoint(1, 0));
    expect(p2.state.endResult.isGameOver).toBe(true);
    expect(p2.state.endResult.winner).toBe('player2');
  });
});
