import { describe, expect, it } from 'vitest';
import { computeExtraTurn } from './bonusTurnPolicy.js';
import { createSquare, createPoint } from '../index.js';

describe('bonusTurnPolicy', () => {
  it('returns false when no square was formed', () => {
    expect(computeExtraTurn(0)).toBe(false);
    expect(computeExtraTurn([])).toBe(false);
  });

  it('returns true when one square was formed', () => {
    const square = createSquare(createPoint(0, 0), 1, 'player1');
    expect(computeExtraTurn(1)).toBe(true);
    expect(computeExtraTurn([square])).toBe(true);
  });

  it('returns true (never more than one extra turn) when multiple squares formed', () => {
    const sq1 = createSquare(createPoint(0, 0), 1, 'player1');
    const sq2 = createSquare(createPoint(0, 1), 1, 'player1');
    expect(computeExtraTurn(2)).toBe(true);
    expect(computeExtraTurn([sq1, sq2])).toBe(true);
  });
});
