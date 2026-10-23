import { describe, expect, it, vi } from 'vitest';
import { theme } from '../../../app/theme/index.js';
import { calculateLayout } from '../geometry/index.js';
import { buildBoardPalette } from '../hooks/index.js';
import { drawHintRing } from './drawHintRing.js';

describe('drawHintRing', () => {
  const palette = buildBoardPalette(theme);
  const layout = calculateLayout(300, 300, 4, 4);

  it('does nothing when hintPoint is null or undefined', () => {
    const ctx = {
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      stroke: vi.fn(),
    } as unknown as CanvasRenderingContext2D;

    drawHintRing(ctx, layout, { hintPoint: null, palette });
    expect(ctx.beginPath).not.toHaveBeenCalled();
  });

  it('draws a circle around hintPoint using theme accent color', () => {
    const ctx = {
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      stroke: vi.fn(),
      strokeStyle: '',
      lineWidth: 0,
      globalAlpha: 1,
    } as unknown as CanvasRenderingContext2D;

    drawHintRing(ctx, layout, { hintPoint: { row: 1, col: 1 }, palette, now: 1000 });

    expect(ctx.beginPath).toHaveBeenCalled();
    expect(ctx.arc).toHaveBeenCalled();
    expect(ctx.stroke).toHaveBeenCalled();
    expect(ctx.strokeStyle).toBe(palette.hintRing);
  });
});
