import { expect, test } from '@playwright/test';
import { getDailyPuzzleIndex, toUtcDateKey } from '@fourandsquare/game-core';
import { calculateLayout, pointToPixel } from '../src/modules/board/geometry/index.js';
import rawPool from '../src/modules/daily/data/dailyPuzzles.v2.json' with { type: 'json' };
import { seedDailyAppStorage } from './helpers/dailySeed.js';

const EPOCH_MS = Date.UTC(2026, 11, 28, 15, 0, 0);
const ONE_DAY_MS = 86_400_000;

function pickNonSolutionMoves(puzzle: (typeof rawPool.puzzles)[number]) {
  const blocked = new Set(
    [...puzzle.preList, ...puzzle.sampleSolution, ...(puzzle.inactiveDots ?? [])].map(
      (p) => `${p.row},${p.col}`,
    ),
  );
  const picks: { row: number; col: number }[] = [];
  for (let r = 0; r < puzzle.nbRow && picks.length < puzzle.coups; r += 1) {
    for (let c = 0; c < puzzle.nbCol && picks.length < puzzle.coups; c += 1) {
      if (!blocked.has(`${r},${c}`)) picks.push({ row: r, col: c });
    }
  }
  return picks;
}

test.describe('DAILY-2 — hint cap & modifier family discovery E2E', () => {
  test('shows hint button after 4 failed attempts, reveals first optimal move and caps victory at 1 star', async ({
    page,
  }) => {
    test.slow();
    await page.setViewportSize({ width: 360, height: 800 });
    await seedDailyAppStorage(page, { unlockLevel3: true, nowMs: EPOCH_MS });
    await page.goto('/#/daily');
    await expect(page.getByTestId('daily-challenge-screen')).toBeVisible();
    await page.getByTestId('daily-rule-continue-btn').click();
    await expect(page.getByTestId('daily-family-rule-card')).toBeHidden();

    const idx = getDailyPuzzleIndex(
      toUtcDateKey(EPOCH_MS),
      rawPool.puzzles.length,
      rawPool.epochUtc,
    );
    const puzzle = rawPool.puzzles[idx];
    expect(puzzle).toBeDefined();
    if (!puzzle) return;

    const canvas = page.getByTestId('board-canvas');
    await expect(canvas).toBeVisible();
    const junk = pickNonSolutionMoves(puzzle);

    const clickDots = async (pts: readonly { row: number; col: number }[], delayMs: number) => {
      for (const pt of pts) {
        const box = await canvas.boundingBox();
        expect(box).not.toBeNull();
        if (!box) return;
        const layout = calculateLayout(box.width, box.height, puzzle.nbRow, puzzle.nbCol);
        const px = pointToPixel(pt, layout);
        await page.mouse.click(box.x + px.x, box.y + px.y);
        await page.waitForTimeout(delayMs);
      }
    };

    for (let attempt = 0; attempt < 4; attempt += 1) {
      await clickDots(junk, 70);
      const modal = page.getByTestId('daily-result-modal');
      await expect(modal).toBeVisible({ timeout: 5000 });
      await modal.getByTestId('daily-retry-btn').click();
      await expect(modal).toBeHidden();
    }

    const hintBtn = page.getByTestId('daily-hint-btn');
    await expect(hintBtn).toBeVisible();
    await hintBtn.click();
    await expect(canvas).toHaveAttribute('data-hint-ring', 'true');
    await expect(page.getByTestId('daily-hint-active-chip')).toBeVisible();

    await clickDots(puzzle.sampleSolution, 90);

    const winModal = page.getByTestId('daily-result-modal');
    await expect(winModal).toBeVisible({ timeout: 5000 });
    await expect(winModal.getByTestId('star-rating')).toHaveAttribute('data-earned', '1');
    await expect(winModal.getByTestId('daily-result-hint-note')).toBeVisible();
    await expect(winModal.getByTestId('streak-badge')).toHaveAttribute('data-count', '1');
  });

  test('shows discovery badge and rule card on goldRush/thaw discovery day', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    const discIdx = rawPool.puzzles.findIndex(
      (p) => p.family === 'goldRush' || p.family === 'thaw',
    );
    expect(discIdx).toBeGreaterThanOrEqual(0);
    const discMs = EPOCH_MS + discIdx * ONE_DAY_MS;
    await seedDailyAppStorage(page, { unlockLevel3: true, nowMs: discMs });
    await page.goto('/#/');
    await page.waitForSelector('[data-testid="adventure-map"]');

    await expect(page.getByTestId('daily-card-discovery-badge')).toBeVisible();
    await page.getByTestId('daily-challenge-map-card').click();
    await expect(page.getByTestId('daily-family-rule-card')).toBeVisible();
    await expect(page.getByTestId('daily-rule-discovery-badge')).toBeVisible();
    await expect(page.getByTestId('daily-family-mini-canvas')).toBeVisible();
    await page.getByTestId('daily-rule-continue-btn').click();
    await expect(page.getByTestId('board-canvas')).toBeVisible();
  });
});
