import { describe, expect, it, vi } from 'vitest';
import { createGrid, createPoint, setCell } from '@fourandsquare/game-core';
import { calculateLayout } from '../geometry/index.js';
import { drawDots } from './drawDots.js';
import type { BoardPalette } from './types.js';

describe('drawDots', () => {
  const dummyPalette: BoardPalette = {
    gridLine: '#ccc',
    dotEmpty: '#eee',
    dotEmptyBorder: '#fff',
    dotInactive: '#999',
    dotToHit: '#eab308',
    dotPressed: '#aaa',
    player1: '#0055ff',
    player2: '#ff5500',
    player2InnerDot: '#fff',
    cellFill1: '#0055ff1e',
    cellFill2: '#ff55001e',
    squareFill1: '#0055ff1e',
    squareFill2: '#ff55001e',
    squareBorder1: '#0055ff',
    squareBorder2: '#ff5500',
    visualAids1: '#0055ffaa',
    visualAids2: '#ff5500aa',
    hintRing: '#ff5500',
    dotNeutral: '#9E9E9E',
    dotNeutralBorder: '#E0E0E0',
  };

  function createMockCtx() {
    const arcCalls: Array<{ x: number; y: number; r: number }> = [];
    const fillStyles: string[] = [];
    return {
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn((x: number, y: number, r: number) => {
        arcCalls.push({ x, y, r });
      }),
      fill: vi.fn(),
      stroke: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 0,
      arcCalls,
      fillStyles,
    } as unknown as CanvasRenderingContext2D & {
      arcCalls: Array<{ x: number; y: number; r: number }>;
    };
  }

  it('draws player 1 and player 2 as solid filled circles with equal outer radii', () => {
    let grid = createGrid(4, 4);
    grid = setCell(grid, createPoint(0, 0), 'player1');
    grid = setCell(grid, createPoint(0, 1), 'player2');

    const layout = calculateLayout(360, 360, 4, 4);
    const ctx = createMockCtx();

    drawDots(ctx, grid, layout, { palette: dummyPalette });

    expect(ctx.fill).toHaveBeenCalled();
    // In two-phase drawing, player dots are drawn in the player layer (larger radius)
    const playerArcs = ctx.arcCalls.filter((a) => a.r > 5);
    const p1Arc = playerArcs[0];
    const p2OuterArc = playerArcs[1];
    if (!p1Arc || !p2OuterArc) throw new Error('Expected player arc calls for p1 and p2');
    expect(p1Arc.r).toBeGreaterThan(0);
    expect(p2OuterArc.r).toBe(p1Arc.r);
  });

  it('draws dots with identical radius on 4x4 and 9x9 grids on the same container', () => {
    let grid4 = createGrid(4, 4);
    grid4 = setCell(grid4, createPoint(0, 0), 'player1');
    const layout4 = calculateLayout(360, 360, 4, 4);
    const ctx4 = createMockCtx();
    drawDots(ctx4, grid4, layout4, { palette: dummyPalette });

    let grid9 = createGrid(9, 9);
    grid9 = setCell(grid9, createPoint(0, 0), 'player1');
    const layout9 = calculateLayout(360, 360, 9, 9);
    const ctx9 = createMockCtx();
    drawDots(ctx9, grid9, layout9, { palette: dummyPalette });

    const firstArc4 = ctx4.arcCalls[0];
    const firstArc9 = ctx9.arcCalls[0];
    if (!firstArc4 || !firstArc9) throw new Error('Expected arc calls for both grids');
    expect(firstArc4.r).toBe(firstArc9.r);
  });

  it('draws inactive dot as grey dot with crossed lines', () => {
    const grid = createGrid(3, 3, [createPoint(1, 1)]);
    const layout = calculateLayout(360, 360, 3, 3);
    const ctx = createMockCtx();
    drawDots(ctx, grid, layout, { palette: dummyPalette });

    expect(ctx.stroke).toHaveBeenCalled();
    expect(ctx.moveTo).toHaveBeenCalled();
    expect(ctx.lineTo).toHaveBeenCalled();
  });

  it('draws pointToHit with golden accent ring when empty and occupied', () => {
    let grid = createGrid(3, 3);
    const pth = createPoint(1, 1);
    const layout = calculateLayout(360, 360, 3, 3);
    const ctxEmpty = createMockCtx();
    drawDots(ctxEmpty, grid, layout, { palette: dummyPalette, pointToHit: pth });
    expect(ctxEmpty.stroke).toHaveBeenCalled();

    grid = setCell(grid, pth, 'player1');
    const ctxOccupied = createMockCtx();
    drawDots(ctxOccupied, grid, layout, { palette: dummyPalette, pointToHit: pth });
    expect(ctxOccupied.stroke).toHaveBeenCalled();
  });
});
