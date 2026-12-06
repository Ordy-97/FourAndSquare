import { describe, expect, it, vi } from 'vitest';
import type { Square } from '@fourandsquare/game-core';
import { theme } from '../../../app/theme/index.js';
import { calculateLayout } from '../geometry/index.js';
import { buildBoardPalette } from '../hooks/index.js';
import { drawWinnerIllumination } from './drawWinnerIllumination.js';

describe('drawWinnerIllumination', () => {
  const palette = buildBoardPalette(theme);
  const layout = calculateLayout(300, 300, 4, 4);

  const mockSquare: Square = {
    key: 'sq-0-0-1',
    topLeft: { row: 0, col: 0 },
    size: 1,
    corners: [
      { row: 0, col: 0 },
      { row: 0, col: 1 },
      { row: 1, col: 1 },
      { row: 1, col: 0 },
    ],
    completedBy: 'player1',
  };

  const mockOpponentSquare: Square = {
    key: 'sq-1-1-1',
    topLeft: { row: 1, col: 1 },
    size: 1,
    corners: [
      { row: 1, col: 1 },
      { row: 1, col: 2 },
      { row: 2, col: 2 },
      { row: 2, col: 1 },
    ],
    completedBy: 'player2',
  };

  it('does nothing when progress is 0 or squares array is empty', () => {
    const ctx = {
      save: vi.fn(),
      restore: vi.fn(),
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
    } as unknown as CanvasRenderingContext2D;

    drawWinnerIllumination(ctx, {
      squares: [mockSquare],
      layout,
      palette,
      progress: 0,
      isVictory: true,
      winner: 'player1',
    });
    expect(ctx.fillRect).not.toHaveBeenCalled();

    drawWinnerIllumination(ctx, {
      squares: [],
      layout,
      palette,
      progress: 0.5,
      isVictory: true,
      winner: 'player1',
    });
    expect(ctx.fillRect).not.toHaveBeenCalled();
  });

  it('draws crisp progressive illumination without blurry halo on victory', () => {
    const ctx = {
      save: vi.fn(),
      restore: vi.fn(),
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      shadowBlur: 10, // Pre-existing value that must be set to 0
      globalAlpha: 1,
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 0,
    } as unknown as CanvasRenderingContext2D;

    drawWinnerIllumination(ctx, {
      squares: [mockSquare, mockOpponentSquare],
      layout,
      palette,
      progress: 0.7,
      isVictory: true,
      winner: 'player1',
    });

    expect(ctx.shadowBlur).toBe(0);
    expect(ctx.fillRect).toHaveBeenCalledTimes(1); // Only player1 square
    expect(ctx.strokeRect).toHaveBeenCalledTimes(1);
    expect(ctx.lineWidth).toBe(3.2); // Emphasizes the final winning square
  });

  it('draws sober illumination for opponent squares on defeat', () => {
    const ctx = {
      save: vi.fn(),
      restore: vi.fn(),
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      shadowBlur: 5,
      globalAlpha: 1,
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 0,
    } as unknown as CanvasRenderingContext2D;

    drawWinnerIllumination(ctx, {
      squares: [mockSquare, mockOpponentSquare],
      layout,
      palette,
      progress: 1,
      isVictory: false,
      winner: 'player2',
    });

    expect(ctx.shadowBlur).toBe(0);
    expect(ctx.fillRect).toHaveBeenCalledTimes(1); // Only player2 square
    expect(ctx.lineWidth).toBe(3.2); // Decisive last square highlighted on defeat
  });
});
