import { describe, expect, it, vi } from 'vitest';
import type { Square } from '@fourandsquare/game-core';
import type { ComboAnimation } from '../animations/index.js';
import type { BoardLayout } from '../geometry/index.js';
import { drawComboIndicator } from './drawComboIndicator.js';
import type { BoardPalette } from './types.js';

const mockLayout: BoardLayout = {
  width: 300,
  height: 300,
  nbRow: 4,
  nbCol: 4,
  cellSize: 50,
  dotCellSize: 50,
  gridWidth: 150,
  gridHeight: 150,
  originX: 25,
  originY: 25,
};

const mockPalette: BoardPalette = {
  gridLine: '#ddd',
  dotEmpty: '#ccc',
  dotInactive: '#999',
  dotToHit: '#EAB308',
  dotPressed: '#444',
  player1: '#2E3192',
  player2: '#F2594B',
  player2InnerDot: '#fff',
  dotEmptyBorder: '#fff',
  cellFill1: '#eef',
  cellFill2: '#fee',
  squareFill1: '#eef',
  squareFill2: '#fee',
  squareBorder1: '#2E3192',
  squareBorder2: '#F2594B',
  visualAids1: '#aaf',
  visualAids2: '#faa',
  hintRing: '#F2594B',
  dotNeutral: '#9E9E9E',
  dotNeutralBorder: '#E0E0E0',
};

const mockSquare: Square = {
  key: '1,1-2,2',
  topLeft: { row: 1, col: 1 },
  size: 1,
  corners: [
    { row: 1, col: 1 },
    { row: 1, col: 2 },
    { row: 2, col: 2 },
    { row: 2, col: 1 },
  ],
  completedBy: 'player1',
};

describe('drawComboIndicator', () => {
  it('does nothing when animation is undefined', () => {
    const ctx = {
      save: vi.fn(),
      restore: vi.fn(),
      fillText: vi.fn(),
    } as unknown as CanvasRenderingContext2D;
    drawComboIndicator(ctx, mockLayout, { palette: mockPalette });
    expect(ctx.save).not.toHaveBeenCalled();
  });

  it('does nothing when animation has expired', () => {
    const ctx = {
      save: vi.fn(),
      restore: vi.fn(),
      fillText: vi.fn(),
    } as unknown as CanvasRenderingContext2D;
    const anim: ComboAnimation = {
      type: 'combo_indicator',
      square: mockSquare,
      count: 2,
      startMs: Date.now() - 1000,
      durationMs: 800,
    };
    drawComboIndicator(ctx, mockLayout, { animation: anim, palette: mockPalette });
    expect(ctx.save).not.toHaveBeenCalled();
  });

  it('draws text with theme color and opacity <= 0.75 when active', () => {
    const ctx = {
      save: vi.fn(),
      restore: vi.fn(),
      fillText: vi.fn(),
      globalAlpha: 1,
      font: '',
      textAlign: '',
      textBaseline: '',
      shadowColor: '',
      shadowBlur: 0,
      fillStyle: '',
    } as unknown as CanvasRenderingContext2D;

    const anim: ComboAnimation = {
      type: 'combo_indicator',
      square: mockSquare,
      count: 2,
      startMs: Date.now() - 400, // half-way through 800ms -> peak opacity
      durationMs: 800,
    };

    drawComboIndicator(ctx, mockLayout, { animation: anim, palette: mockPalette });
    expect(ctx.save).toHaveBeenCalled();
    expect(ctx.restore).toHaveBeenCalled();
    expect(ctx.fillText).toHaveBeenCalledWith('Combo x2', expect.any(Number), expect.any(Number));
    expect(ctx.globalAlpha).toBeGreaterThan(0);
    expect(ctx.globalAlpha).toBeLessThanOrEqual(0.75);
    expect(ctx.fillStyle).toBe(mockPalette.player1);
  });
});
