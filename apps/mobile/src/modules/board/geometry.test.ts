import { describe, expect, it } from 'vitest';
import { createPoint } from '@fourandsquare/game-core';
import { getPlayerDotRadius } from './config/index.js';
import {
  calculateLayout,
  pixelToNearestPoint,
  pointToPixel,
  resolveTolerance,
} from './geometry/index.js';

describe('Board Geometry', () => {
  it('calculates layout with 0.35 * pas margin and pas = side / (n - 1 + 0.7)', () => {
    const layout = calculateLayout(370, 600, 4, 4);

    expect(layout.width).toBe(370);
    expect(layout.height).toBe(370);
    expect(layout.cellSize).toBeCloseTo(100, 0.1);
    expect(layout.originX).toBeCloseTo(35, 0.1);
    expect(layout.originY).toBeCloseTo(35, 0.1);
    expect(layout.dotCellSize).toBeCloseTo(370 / 8.7, 0.1);
  });

  it('guarantees identical dotCellSize and dot radius across all grid sizes for a given container', () => {
    const containers = [320, 360, 400, 500];
    for (const container of containers) {
      const layout9 = calculateLayout(container, container, 9, 9);
      for (let size = 4; size <= 9; size += 1) {
        const layout = calculateLayout(container, container, size, size);
        expect(layout.dotCellSize).toBeCloseTo(layout9.cellSize, 0.001);
        expect(getPlayerDotRadius(layout.dotCellSize)).toBe(getPlayerDotRadius(layout9.cellSize));
      }
    }
  });

  it('guarantees max dot disk is entirely within canvas for sizes 4-9 and containers 320-500px', () => {
    const containers = [320, 360, 400, 500];
    for (let size = 4; size <= 9; size += 1) {
      for (const container of containers) {
        const layout = calculateLayout(container, container, size, size);
        const maxRadius = getPlayerDotRadius(layout.dotCellSize);

        for (let r = 0; r < size; r += 1) {
          for (let c = 0; c < size; c += 1) {
            const pix = pointToPixel(createPoint(r, c), layout);
            expect(pix.x - maxRadius).toBeGreaterThanOrEqual(0);
            expect(pix.y - maxRadius).toBeGreaterThanOrEqual(0);
            expect(pix.x + maxRadius).toBeLessThanOrEqual(layout.width + 0.5);
            expect(pix.y + maxRadius).toBeLessThanOrEqual(layout.height + 0.5);
          }
        }
      }
    }
  });

  it('guarantees cellSize >= 40px for 8x8 and >= 35px for 9x9 on 360x800 container', () => {
    const layout8 = calculateLayout(344, 520, 8, 8);
    expect(layout8.cellSize).toBeGreaterThanOrEqual(40);

    const layout9 = calculateLayout(344, 520, 9, 9);
    expect(layout9.cellSize).toBeGreaterThanOrEqual(35);
  });

  it('works in the margin for pixelToNearestPoint', () => {
    const layout = calculateLayout(370, 370, 4, 4);
    // (0,0) center is at (35, 35). Click in left margin at (10, 35)
    const inMargin = pixelToNearestPoint(10, 35, layout);
    expect(inMargin).toEqual(createPoint(0, 0));

    // Corner margin click at (15, 15)
    const inCornerMargin = pixelToNearestPoint(15, 15, layout);
    expect(inCornerMargin).toEqual(createPoint(0, 0));
  });

  it('performs exact round-trip conversion between point and pixel', () => {
    const layout = calculateLayout(344, 520, 8, 8);
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const pt = createPoint(r, c);
        const pixel = pointToPixel(pt, layout);
        const resolved = pixelToNearestPoint(pixel.x, pixel.y, layout);
        expect(resolved).toEqual(pt);
      }
    }
  });

  it('rejects points outside canvas bounds', () => {
    const layout = calculateLayout(344, 520, 4, 4);
    expect(pixelToNearestPoint(-10, -10, layout)).toBeNull();
    expect(pixelToNearestPoint(1000, 1000, layout)).toBeNull();
  });

  it('guarantees >= 44px step on rectangular 10x6, 9x6 and 7x4 at 360px screen width', () => {
    for (const [nbRow, nbCol] of [
      [7, 4],
      [9, 6],
      [10, 6],
    ] as const) {
      const layout = calculateLayout(344, 420, nbRow, nbCol);
      expect(layout.cellSize).toBeGreaterThanOrEqual(44);
    }
    // Tight vertical space on 360px mobile does NOT shrink 10x6 below 44px (container scrolls instead)
    const tightLayout = calculateLayout(344, 340, 10, 6);
    expect(tightLayout.cellSize).toBeGreaterThanOrEqual(44);
    expect(tightLayout.height).toBeGreaterThan(340);
  });

  it('adapts touch tolerance for dense grids', () => {
    expect(resolveTolerance(25)).toBeCloseTo(12, 0.5);
    expect(resolveTolerance(80)).toBe(22);
  });
});
