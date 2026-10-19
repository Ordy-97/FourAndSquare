import { describe, expect, it, vi } from 'vitest';
import { createPoint } from '@fourandsquare/game-core';
import type { BoardLayout } from '../geometry/index.js';
import { drawLastAiMove } from './drawLastAiMove.js';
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
    dotPressed: '#aaa',
    player1: '#0055ff',
    player2: '#ff5500',
    squareFill1: '#0055ff22',
    squareFill2: '#ff550022',
    squareBorder1: '#0055ff',
    squareBorder2: '#ff5500',
    visualAids1: '#0055ffaa',
    visualAids2: '#ff5500aa',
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

  it('draws a fine static ring in adversary color around the last AI point', () => {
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
});
