import { describe, expect, it, vi } from 'vitest';
import type { CellOwnershipGrid } from '@fourandsquare/game-core';
import { calculateLayout } from '../geometry/index.js';
import { drawCellFills } from './drawCellFills.js';
import type { BoardPalette } from './types.js';

describe('drawCellFills', () => {
  const dummyPalette: BoardPalette = {
    gridLine: '#ccc',
    dotEmpty: '#4B5563',
    dotEmptyBorder: '#FDFDF8',
    dotInactive: '#999',
    dotToHit: '#EAB308',
    dotPressed: '#aaa',
    player1: '#2E3192',
    player2: '#F2594B',
    player2InnerDot: '#FDFDF8',
    cellFill1: 'rgba(46, 49, 146, 0.12)',
    cellFill2: 'rgba(242, 89, 75, 0.12)',
    squareFill1: 'rgba(46, 49, 146, 0.12)',
    squareFill2: 'rgba(242, 89, 75, 0.12)',
    squareBorder1: '#2E3192',
    squareBorder2: '#F2594B',
    visualAids1: '#aaf',
    visualAids2: '#faa',
    hintRing: '#F2594B',
    dotNeutral: '#9E9E9E',
    dotNeutralBorder: '#E0E0E0',
  };

  function createMockCtx() {
    const fills: Array<{ style: string; path?: boolean; rect?: boolean }> = [];
    return {
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      closePath: vi.fn(),
      fill: vi.fn(function (this: { fillStyle: string }) {
        fills.push({ style: this.fillStyle, path: true });
      }),
      fillRect: vi.fn(function (this: { fillStyle: string }) {
        fills.push({ style: this.fillStyle, rect: true });
      }),
      fillStyle: '',
      fills,
    } as unknown as CanvasRenderingContext2D & {
      fills: Array<{ style: string; path?: boolean; rect?: boolean }>;
    };
  }

  it('draws nothing when grid has no owner', () => {
    const ownership: CellOwnershipGrid = [
      ['none', 'none'],
      ['none', 'none'],
    ];
    const layout = calculateLayout(300, 300, 3, 3);
    const ctx = createMockCtx();
    drawCellFills(ctx, ownership, layout, dummyPalette);
    expect(ctx.fillRect).not.toHaveBeenCalled();
    expect(ctx.fill).not.toHaveBeenCalled();
  });

  it('draws single fill rect for player 1 and player 2', () => {
    const ownership: CellOwnershipGrid = [['player1', 'player2']];
    const layout = calculateLayout(300, 300, 2, 3);
    const ctx = createMockCtx();
    drawCellFills(ctx, ownership, layout, dummyPalette);

    expect(ctx.fillRect).toHaveBeenCalledTimes(2);
    expect(ctx.fills[0]?.style).toBe(dummyPalette.cellFill1);
    expect(ctx.fills[1]?.style).toBe(dummyPalette.cellFill2);
  });

  it('draws two diagonal half-triangles for contested ("both") cells', () => {
    const ownership: CellOwnershipGrid = [['both']];
    const layout = calculateLayout(300, 300, 2, 2);
    const ctx = createMockCtx();
    drawCellFills(ctx, ownership, layout, dummyPalette);

    // Contested cells draw two triangles with path and fill()
    expect(ctx.beginPath).toHaveBeenCalledTimes(2);
    expect(ctx.fill).toHaveBeenCalledTimes(2);
    expect(ctx.fills[0]?.style).toBe(dummyPalette.cellFill1);
    expect(ctx.fills[1]?.style).toBe(dummyPalette.cellFill2);
  });
});
