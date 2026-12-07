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

  const createMockCtx = (extra: Record<string, unknown> = {}) =>
    ({
      save: vi.fn(),
      restore: vi.fn(),
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      shadowBlur: 0,
      globalAlpha: 1,
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 0,
      ...extra,
    }) as unknown as CanvasRenderingContext2D;

  it('does nothing when progress is 0 or squares array is empty', () => {
    const ctx = createMockCtx();
    drawWinnerIllumination(ctx, {
      squares: [mockSquare],
      layout,
      palette,
      progress: 0,
      isVictory: true,
      winner: 'player1',
    });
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
    const ctx = createMockCtx({ shadowBlur: 10 });
    drawWinnerIllumination(ctx, {
      squares: [mockSquare, mockOpponentSquare],
      layout,
      palette,
      progress: 0.7,
      isVictory: true,
      winner: 'player1',
    });
    expect(ctx.shadowBlur).toBe(0);
    expect(ctx.fillRect).toHaveBeenCalledTimes(1);
    expect(ctx.strokeRect).toHaveBeenCalledTimes(1);
    expect(ctx.lineWidth).toBe(3.2);
  });

  it('draws sober illumination for opponent squares on defeat', () => {
    const ctx = createMockCtx({ shadowBlur: 5 });
    drawWinnerIllumination(ctx, {
      squares: [mockSquare, mockOpponentSquare],
      layout,
      palette,
      progress: 1,
      isVictory: false,
      winner: 'player2',
    });
    expect(ctx.shadowBlur).toBe(0);
    expect(ctx.fillRect).toHaveBeenCalledTimes(1);
    expect(ctx.lineWidth).toBe(3.2);
  });

  it('traces rotated polygon path for tilted winning squares', () => {
    const tiltedSq: Square = {
      key: 'tilted:0,1:1,1',
      topLeft: { row: 0, col: 1 },
      size: 1,
      corners: [
        { row: 0, col: 1 },
        { row: 1, col: 2 },
        { row: 2, col: 1 },
        { row: 1, col: 0 },
      ],
      completedBy: 'player1',
      isTilted: true,
    };
    const ctx = createMockCtx({
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      closePath: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
    });
    drawWinnerIllumination(ctx, {
      squares: [tiltedSq],
      layout,
      palette,
      progress: 0.8,
      isVictory: true,
      winner: 'player1',
    });
    expect(ctx.beginPath).toHaveBeenCalledTimes(1);
    expect(ctx.lineTo).toHaveBeenCalledTimes(3);
    expect(ctx.fill).toHaveBeenCalledTimes(1);
    expect(ctx.stroke).toHaveBeenCalledTimes(1);
  });
});
