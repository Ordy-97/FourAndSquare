import { describe, expect, it, vi } from 'vitest';
import { theme } from '../../../app/theme/index.js';
import { calculateLayout } from '../geometry/index.js';
import { buildBoardPalette } from '../hooks/index.js';
import { drawFloatingLabel } from './drawFloatingLabel.js';

function createMockCtx() {
  return {
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    roundRect: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillText: vi.fn(),
    measureText: vi.fn((text: string) => ({ width: text.length * 8 })),
    font: '',
    globalAlpha: 1,
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 0,
    textAlign: 'left',
    textBaseline: 'alphabetic',
    shadowBlur: 0,
  } as unknown as CanvasRenderingContext2D;
}

describe('drawFloatingLabel', () => {
  const palette = buildBoardPalette(theme);
  const layout = calculateLayout(240, 240, 4, 4);

  it('clamps horizontal and vertical coordinates inside canvas bounds for edge anchors', () => {
    const ctx = createMockCtx();
    const startMs = Date.now() - 400;

    drawFloatingLabel(ctx, layout, {
      anchorX: 4,
      anchorY: 4,
      baseOffset: 20,
      startMs,
      durationMs: 1200,
      label: 'Carré dans le carré !',
      fillColor: palette.player1,
      palette,
    });

    expect(ctx.fillText).toHaveBeenCalledTimes(1);
    const [, x, y] = (ctx.fillText as ReturnType<typeof vi.fn>).mock.calls[0] as [
      string,
      number,
      number,
    ];
    const textHalfW = ('Carré dans le carré !'.length * 8) / 2 + 8;
    expect(x).toBeGreaterThanOrEqual(6 + textHalfW - 1);
    expect(y).toBeGreaterThan(6);
    expect(y).toBeLessThan(layout.height - 6);

    const fontMatch = / (\d+)px /.exec(ctx.font);
    expect(Number(fontMatch?.[1])).toBeLessThanOrEqual(14);
  });

  it('clamps right-edge labels so they stay within layout width', () => {
    const ctx = createMockCtx();
    const startMs = Date.now() - 400;

    drawFloatingLabel(ctx, layout, {
      anchorX: layout.width - 2,
      anchorY: layout.height / 2,
      baseOffset: 16,
      startMs,
      durationMs: 1200,
      label: 'Double menace',
      fillColor: palette.player1,
      palette,
    });

    const [, x] = (ctx.fillText as ReturnType<typeof vi.fn>).mock.calls[0] as [
      string,
      number,
      number,
    ];
    const halfW = ('Double menace'.length * 8) / 2 + 8;
    expect(x + halfW).toBeLessThanOrEqual(layout.width - 6 + 1);
  });
});
