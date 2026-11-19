import { describe, expect, it, vi } from 'vitest';
import { createPoint } from '@fourandsquare/game-core';
import type { BoardLayout } from '../geometry/index.js';
import { drawLastAiMove, shouldDrawLastAiMove } from './drawLastAiMove.js';
import type { BoardPalette } from './types.js';

describe('drawLastAiMove', () => {
  const dummyLayout: BoardLayout = {
    width: 300,
    height: 300,
    originX: 10,
    originY: 10,
    cellSize: 40,
    dotCellSize: 40,
    gridWidth: 120,
    gridHeight: 120,
    nbRow: 4,
    nbCol: 4,
  };

  const dummyPalette: BoardPalette = {
    gridLine: '#ccc',
    dotEmpty: '#eee',
    dotInactive: '#999',
    dotToHit: '#EAB308',
    dotPressed: '#aaa',
    player1: '#0055ff',
    player2: '#ff5500',
    player2InnerDot: '#fff',
    dotEmptyBorder: '#fff',
    cellFill1: '#0055ff22',
    cellFill2: '#ff550022',
    squareFill1: '#0055ff22',
    squareFill2: '#ff550022',
    squareBorder1: '#0055ff',
    squareBorder2: '#ff5500',
    visualAids1: '#0055ffaa',
    visualAids2: '#ff5500aa',
    hintRing: '#ff5500',
    dotNeutral: '#9E9E9E',
    dotNeutralBorder: '#E0E0E0',
  };

  function createMockCtx() {
    return {
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      stroke: vi.fn(),
      strokeStyle: '',
      lineWidth: 0,
    } as unknown as CanvasRenderingContext2D;
  }

  it('does nothing when lastAiMove is null or undefined', () => {
    const ctx = createMockCtx();
    drawLastAiMove(ctx, dummyLayout, { lastAiMove: null, palette: dummyPalette });
    expect(ctx.stroke).not.toHaveBeenCalled();
    expect(ctx.save).not.toHaveBeenCalled();
  });

  it('draws a fine static ring in adversary color around the last AI point on 4x4+ grid', () => {
    const ctx = createMockCtx();
    const pt = createPoint(1, 2);
    drawLastAiMove(ctx, dummyLayout, { lastAiMove: pt, palette: dummyPalette });

    expect(ctx.save).toHaveBeenCalled();
    expect(ctx.strokeStyle).toBe(dummyPalette.player2);
    expect(ctx.beginPath).toHaveBeenCalled();
    // originX (10) + col (2) * cellSize (40) = 90
    // originY (10) + row (1) * cellSize (40) = 50
    expect(ctx.arc).toHaveBeenCalledWith(90, 50, expect.any(Number), 0, Math.PI * 2);
    expect(ctx.stroke).toHaveBeenCalled();
    expect(ctx.restore).toHaveBeenCalled();
  });

  it('does not draw ring on 2x2 grid', () => {
    const ctx = createMockCtx();
    const layout2x2 = { ...dummyLayout, nbRow: 2, nbCol: 2 };
    drawLastAiMove(ctx, layout2x2, { lastAiMove: createPoint(0, 1), palette: dummyPalette });
    expect(ctx.stroke).not.toHaveBeenCalled();
    expect(ctx.save).not.toHaveBeenCalled();
  });

  it('does not draw ring on 3x3 grid', () => {
    const ctx = createMockCtx();
    const layout3x3 = { ...dummyLayout, nbRow: 3, nbCol: 3 };
    drawLastAiMove(ctx, layout3x3, { lastAiMove: createPoint(1, 1), palette: dummyPalette });
    expect(ctx.stroke).not.toHaveBeenCalled();
    expect(ctx.save).not.toHaveBeenCalled();
  });

  it('shouldDrawLastAiMove returns false for 2x2 and 3x3, true for 4x4+', () => {
    expect(shouldDrawLastAiMove({ nbRow: 2, nbCol: 2 })).toBe(false);
    expect(shouldDrawLastAiMove({ nbRow: 3, nbCol: 3 })).toBe(false);
    expect(shouldDrawLastAiMove({ nbRow: 4, nbCol: 4 })).toBe(true);
    expect(shouldDrawLastAiMove({ nbRow: 5, nbCol: 5 })).toBe(true);
    expect(shouldDrawLastAiMove({ nbRow: 8, nbCol: 8 })).toBe(true);
  });
});
