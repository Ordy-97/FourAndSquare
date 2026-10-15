import { describe, expect, it } from 'vitest';
import { createPoint } from './index.js';

describe('game-core entrypoint', () => {
  it('creates an immutable point correctly', () => {
    const point = createPoint(2, 3);
    expect(point.row).toBe(2);
    expect(point.col).toBe(3);
    expect(Object.isFrozen(point)).toBe(true);
  });
});
