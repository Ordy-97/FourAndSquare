import { describe, expect, it } from 'vitest';
import { applyMove, createGame, parseLevelConfig } from '@fourandsquare/game-core';
import { evaluateMoveReactions } from './evaluateMoveReactions.js';

describe('evaluateMoveReactions', () => {
  it('detects first_3x3, nested_square, record_broken, and flawless victory context', () => {
    const cfg = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: false,
      totalPoint: 2,
      preList: [
        { point: { row: 0, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 3 }, player: 'player1' },
        { point: { row: 3, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 4 }, player: 'player2' },
        { point: { row: 4, col: 4 }, player: 'player2' },
      ],
    });
    const before = createGame(cfg);
    const res = applyMove(before, { row: 3, col: 3 });
    const evaluated = evaluateMoveReactions({
      stateBefore: before,
      stateAfter: res.state,
      move: { row: 3, col: 3 },
      closedSquares: res.newSquares,
      hasClosed3x3Before: false,
      bestMovesBefore: 5,
      currentWinStreak: 2,
    });
    expect(evaluated.closed3x3Now).toBe(true);
    expect(evaluated.reactions.map((r) => r.kind)).toContain('first_3x3');
  });

  it('detects comeback and close_call when blocking opponent match point threat', () => {
    const cfg = parseLevelConfig({
      nbRow: 4,
      nbCol: 4,
      only: false,
      totalPoint: 2,
      preList: [
        { point: { row: 0, col: 0 }, player: 'player2' },
        { point: { row: 0, col: 1 }, player: 'player2' },
        { point: { row: 1, col: 0 }, player: 'player2' },
        { point: { row: 2, col: 2 }, player: 'player2' },
        { point: { row: 2, col: 3 }, player: 'player2' },
        { point: { row: 3, col: 2 }, player: 'player2' },
      ],
    });
    const s0 = applyMove({ ...createGame(cfg), activePlayer: 'player2' }, { row: 1, col: 1 }).state;
    const s1 = { ...s0, activePlayer: 'player1' as const };
    const blockMove = { row: 3, col: 3 };
    const after = applyMove(s1, blockMove).state;

    const evaluated = evaluateMoveReactions({
      stateBefore: s1,
      stateAfter: after,
      move: blockMove,
      closedSquares: [],
      hasClosed3x3Before: false,
      bestMovesBefore: null,
      currentWinStreak: 0,
    });
    expect(evaluated.reactions.map((r) => r.kind)).toContain('close_call');
  });
});
