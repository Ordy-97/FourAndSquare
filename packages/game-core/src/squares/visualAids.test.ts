import { describe, expect, it } from 'vitest';
import { createPoint } from '../grid/index.js';
import { applyMove, createGame } from '../turn/index.js';
import { getVisualAids } from './visualAids.js';

describe('getVisualAids', () => {
  it('returns pairs of points that can still form a square (simple case)', () => {
    let game = createGame({ nbRow: 4, nbCol: 4 });
    game = applyMove(game, createPoint(0, 0)).state;
    game = applyMove(game, createPoint(3, 3)).state;
    game = applyMove(game, createPoint(0, 1)).state;

    const aids = getVisualAids(game, 'player1');
    expect(aids.length).toBeGreaterThanOrEqual(1);
    expect(aids).toContainEqual([createPoint(0, 0), createPoint(0, 1)]);

    const aidsP2 = getVisualAids(game, 'player2');
    expect(aidsP2).toEqual([]);
  });

  it('excludes squares blocked by an opponent point', () => {
    let game = createGame({ nbRow: 4, nbCol: 4 });
    game = applyMove(game, createPoint(0, 0)).state;
    game = applyMove(game, createPoint(1, 1)).state;
    game = applyMove(game, createPoint(0, 1)).state;
    game = applyMove(game, createPoint(2, 2)).state;

    const aids = getVisualAids(game, 'player1');
    expect(aids).not.toContainEqual([createPoint(0, 0), createPoint(0, 1)]);
  });

  it('excludes squares blocked by an inactive dot', () => {
    const game = createGame({
      nbRow: 4,
      nbCol: 4,
      inactiveDots: [createPoint(1, 1)],
    });
    let cur = applyMove(game, createPoint(0, 0)).state;
    cur = applyMove(cur, createPoint(3, 3)).state;
    cur = applyMove(cur, createPoint(0, 1)).state;

    const aids = getVisualAids(cur, 'player1');
    expect(aids).not.toContainEqual([createPoint(0, 0), createPoint(0, 1)]);
  });

  it('does not return pairs for an already completed square', () => {
    const game = createGame({ nbRow: 4, nbCol: 4 });
    const completedGame = {
      ...game,
      completedSquares: [
        {
          key: '0,0:1',
          topLeft: createPoint(0, 0),
          size: 1,
          corners: [
            createPoint(0, 0),
            createPoint(0, 1),
            createPoint(1, 0),
            createPoint(1, 1),
          ] as const,
          completedBy: 'player1' as const,
        },
      ],
    };
    const aids = getVisualAids(completedGame, 'player1');
    expect(aids).not.toContainEqual([createPoint(0, 0), createPoint(0, 1)]);
  });

  it('never returns pairs between corners of an already completed square after actual moves', () => {
    let game = createGame({ nbRow: 4, nbCol: 4 });
    game = applyMove(game, createPoint(0, 0)).state;
    game = applyMove(game, createPoint(0, 1)).state;
    game = applyMove(game, createPoint(1, 0)).state;
    game = applyMove(game, createPoint(1, 1)).state;

    const aids = getVisualAids(game, 'player1');
    expect(aids).not.toContainEqual([createPoint(0, 0), createPoint(0, 1)]);
    expect(aids).not.toContainEqual([createPoint(0, 0), createPoint(1, 0)]);
    expect(aids).not.toContainEqual([createPoint(0, 1), createPoint(1, 1)]);
    expect(aids).not.toContainEqual([createPoint(1, 0), createPoint(1, 1)]);
  });

  it('never returns diagonal pairs even when diagonal corners are owned', () => {
    let game = createGame({ nbRow: 4, nbCol: 4 });
    game = applyMove(game, createPoint(0, 0)).state;
    game = applyMove(game, createPoint(3, 0)).state;
    game = applyMove(game, createPoint(2, 2)).state;

    const aids = getVisualAids(game, 'player1');
    expect(aids).not.toContainEqual([createPoint(0, 0), createPoint(2, 2)]);
  });

  it('excludes edge aid if intermediate point along the edge is opponent', () => {
    let game = createGame({ nbRow: 5, nbCol: 5 });
    // p1 at (0, 0)
    game = applyMove(game, createPoint(0, 0)).state;
    // p2 at (1, 0) - intermediate on the edge from (0,0) to (2,0)
    game = applyMove(game, createPoint(1, 0)).state;
    // p1 at (2, 0)
    game = applyMove(game, createPoint(2, 0)).state;
    // p2 at (4, 4)
    game = applyMove(game, createPoint(4, 4)).state;

    const aids = getVisualAids(game, 'player1');
    // (0,0) and (2,0) cannot have an aid line because (1,0) is opponent
    expect(aids).not.toContainEqual([createPoint(0, 0), createPoint(2, 0)]);
  });
});
