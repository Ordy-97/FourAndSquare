import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 360, height: 800 } });

const __dirname = path.dirname(fileURLToPath(import.meta.url));

interface FasDebugWindow {
  readonly boardState: {
    readonly completedSquares: ReadonlyArray<unknown>;
    readonly grid: {
      readonly nbRow: number;
      readonly nbCol: number;
      readonly cells: ReadonlyArray<ReadonlyArray<string>>;
    };
  } | null;
  readonly layout: {
    readonly originX: number;
    readonly originY: number;
    readonly cellSize: number;
    readonly nbRow: number;
    readonly nbCol: number;
  } | null;
}

function ensureScreenshotsDir(): string {
  const dir = path.resolve(__dirname, 'screenshots');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

test.describe('Stacked Squares Scenario E2E (?scenario=stacked)', () => {
  test('9x9 grid renders with >= 8 stacked squares, free dots contrast >= 3:1, and cap fill opacity <= 0.14', async ({
    page,
  }) => {
    await page.goto('/#/dev/board?scenario=stacked');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(300);

    const result = await page.evaluate(() => {
      const dbg = (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__;
      const state = dbg.boardState;
      const layout = dbg.layout;
      const canvas = document.querySelector('canvas');
      if (!state || !layout || !canvas) throw new Error('Debug state not ready');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) throw new Error('2D context unavailable');

      const dpr = window.devicePixelRatio || 1;

      const toLin = (c: number) => {
        const n = c / 255;
        return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
      };
      const getLum = (data: Uint8ClampedArray) => {
        const a = (data[3] ?? 255) / 255;
        const r = Math.round((data[0] ?? 0) * a + 253 * (1 - a));
        const g = Math.round((data[1] ?? 0) * a + 253 * (1 - a));
        const b = Math.round((data[2] ?? 0) * a + 248 * (1 - a));
        return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
      };

      const computeMinContrast = () => {
        let minC = 999;
        let count = 0;
        for (let r = 0; r < layout.nbRow; r += 1) {
          for (let c = 0; c < layout.nbCol; c += 1) {
            if (state.grid.cells[r]?.[c] !== 'empty') continue;
            count += 1;
            const cx = Math.round((layout.originX + c * layout.cellSize) * dpr);
            const cy = Math.round((layout.originY + r * layout.cellSize) * dpr);
            const dotLum = getLum(ctx.getImageData(cx, cy, 1, 1).data);
            const ox = Math.round(cx + layout.cellSize * 0.28 * dpr);
            const oy = Math.round(cy + layout.cellSize * 0.28 * dpr);
            const bgLum = getLum(ctx.getImageData(ox, oy, 1, 1).data);
            const [hi, lo] = dotLum > bgLum ? [dotLum, bgLum] : [bgLum, dotLum];
            const contrast = (hi + 0.05) / (lo + 0.05);
            if (contrast < minC) minC = contrast;
          }
        }
        return { minContrast: minC, freeDotsCount: count };
      };

      const computeMaxOpacity = () => {
        let maxA = 0;
        for (let r = 0; r < layout.nbRow - 1; r += 1) {
          for (let c = 0; c < layout.nbCol - 1; c += 1) {
            const x1 = (layout.originX + (c + 0.75) * layout.cellSize) * dpr;
            const y1 = (layout.originY + (r + 0.25) * layout.cellSize) * dpr;
            const a1 = (ctx.getImageData(Math.round(x1), Math.round(y1), 1, 1).data[3] ?? 0) / 255;
            const x2 = (layout.originX + (c + 0.25) * layout.cellSize) * dpr;
            const y2 = (layout.originY + (r + 0.75) * layout.cellSize) * dpr;
            const a2 = (ctx.getImageData(Math.round(x2), Math.round(y2), 1, 1).data[3] ?? 0) / 255;
            maxA = Math.max(maxA, a1, a2);
          }
        }
        return maxA;
      };

      const { minContrast, freeDotsCount } = computeMinContrast();
      return {
        completedSquaresCount: state.completedSquares.length,
        freeDotsCount,
        minContrast,
        maxObservedOpacity: computeMaxOpacity(),
      };
    });

    expect(result.completedSquaresCount).toBeGreaterThanOrEqual(8);
    expect(result.freeDotsCount).toBeGreaterThan(10);
    expect(result.minContrast).toBeGreaterThanOrEqual(3.0);
    expect(result.maxObservedOpacity).toBeLessThanOrEqual(0.14);

    const shotDir = ensureScreenshotsDir();
    await page.screenshot({ path: path.join(shotDir, 'stacked_9x9.png') });
  });

  test('captures screenshots in 4x4, 8x8 and 9x9 at 360x800', async ({ page }) => {
    const shotDir = ensureScreenshotsDir();

    await page.goto('/#/dev/board?scenario=stacked&size=4');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(shotDir, 'stacked_4x4.png') });

    await page.goto('/#/dev/board?scenario=stacked&size=8');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(shotDir, 'stacked_8x8.png') });
  });
});
