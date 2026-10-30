import { describe, expect, it } from 'vitest';
import { createPoint } from '../grid/index.js';
import { createSquare } from './squareUtils.js';
import { computeCellOwnership } from './ownership.js';

describe('computeCellOwnership', () => {
  it('returns empty grid when grid dimensions are smaller than 2', () => {
    const ownership = computeCellOwnership({
      grid: { nbRow: 1, nbCol: 1 },
      completedSquares: [],
    });
    expect(ownership).toEqual([]);
  });

  it('handles "aucun": all cells are none when no squares are formed', () => {
    const ownership = computeCellOwnership({
      grid: { nbRow: 4, nbCol: 4 },
      completedSquares: [],
    });
    expect(ownership.length).toBe(3);
    expect(ownership[0]?.length).toBe(3);
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        expect(ownership[r]?.[c]).toBe('none');
      }
    }
  });

  it('handles "carrés imbriqués": nested squares of the same player produce single player ownership', () => {
    const sqBig = createSquare(createPoint(0, 0), 2, 'player1');
    const sqSmall = createSquare(createPoint(0, 0), 1, 'player1');
    const sqSmall2 = createSquare(createPoint(1, 1), 1, 'player1');

    const ownership = computeCellOwnership({
      grid: { nbRow: 4, nbCol: 4 },
      completedSquares: [sqBig, sqSmall, sqSmall2],
    });

    expect(ownership[0]?.[0]).toBe('player1');
    expect(ownership[0]?.[1]).toBe('player1');
    expect(ownership[1]?.[0]).toBe('player1');
    expect(ownership[1]?.[1]).toBe('player1');

    expect(ownership[2]?.[2]).toBe('none');
    expect(ownership[0]?.[2]).toBe('none');
  });

  it('handles "carrés contestés": cells covered by both players return "both"', () => {
    const sqP1 = createSquare(createPoint(0, 0), 2, 'player1');
    const sqP2 = createSquare(createPoint(1, 1), 1, 'player2');
    const sqP2Separate = createSquare(createPoint(2, 2), 1, 'player2');

    const ownership = computeCellOwnership({
      grid: { nbRow: 4, nbCol: 4 },
      completedSquares: [sqP1, sqP2, sqP2Separate],
    });

    expect(ownership[0]?.[0]).toBe('player1');
    expect(ownership[0]?.[1]).toBe('player1');
    expect(ownership[1]?.[0]).toBe('player1');
    expect(ownership[1]?.[1]).toBe('both');
    expect(ownership[2]?.[2]).toBe('player2');
    expect(ownership[2]?.[0]).toBe('none');
  });

  it('correctly bounds check squares extending outside or along borders', () => {
    const sq = createSquare(createPoint(2, 2), 1, 'player2');
    const ownership = computeCellOwnership({
      grid: { nbRow: 4, nbCol: 4 },
      completedSquares: [sq],
    });
    expect(ownership[2]?.[2]).toBe('player2');
    expect(ownership[1]?.[1]).toBe('none');
  });
});
