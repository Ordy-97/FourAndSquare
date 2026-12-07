import { describe, expect, it, vi } from 'vitest';
import { theme } from '../../../app/theme/index.js';
import { calculateLayout } from '../geometry/index.js';
import { buildBoardPalette } from '../hooks/index.js';
import { drawHintSquare } from './drawHintRing.js';

function createMockCtx() {
  const pathPoints: Array<{ op: 'move' | 'line'; x: number; y: number }> = [];
  const ctx = {
    save: vi.fn(),
    restore: vi.fn(),
    setLineDash: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn((x: number, y: number) => pathPoints.push({ op: 'move', x, y })),
    lineTo: vi.fn((x: number, y: number) => pathPoints.push({ op: 'line', x, y })),
    closePath: vi.fn(),
    stroke: vi.fn(),
    globalAlpha: 1,
    strokeStyle: '',
    lineWidth: 1,
  } as unknown as CanvasRenderingContext2D;
  return { ctx, pathPoints };
}

describe('drawHintSquare', () => {
  it('traces the 4 corners around the perimeter without crossing diagonals', () => {
    const layout = calculateLayout(300, 300, 5, 5);
    const palette = buildBoardPalette(theme);
    const { ctx, pathPoints } = createMockCtx();

    // Intentionally supply squareScanner [TL, TR, BL, BR] order that used to cross diagonals
    drawHintSquare(ctx, layout, {
      corners: [
        { row: 1, col: 1 },
        { row: 1, col: 2 },
        { row: 2, col: 1 },
        { row: 2, col: 2 },
      ],
      palette,
      now: 0,
    });

    expect(ctx.strokeStyle).toBe(palette.player1);
    expect(pathPoints).toHaveLength(4);
    for (let i = 0; i < pathPoints.length; i += 1) {
      const a = pathPoints[i];
      const b = pathPoints[(i + 1) % pathPoints.length];
      if (!a || !b) continue;
      // Adjacent perimeter edges share either x or y (never a diagonal X jump where both dx and dy != 0)
      const sameAxis = Math.abs(a.x - b.x) < 0.01 || Math.abs(a.y - b.y) < 0.01;
      expect(sameAxis).toBe(true);
    }
  });
});
