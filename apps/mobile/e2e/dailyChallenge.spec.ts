import { expect, test } from '@playwright/test';
import { getDailyPuzzleIndex, toUtcDateKey } from '@fourandsquare/game-core';
import { calculateLayout, pointToPixel } from '../src/modules/board/geometry/index.js';
import rawPool from '../src/modules/daily/data/dailyPuzzles.v2.json' with { type: 'json' };
import { assertNoHudOverlap, seedDailyAppStorage } from './helpers/dailySeed.js';

const DAY0_MS = Date.UTC(2026, 11, 28, 15, 0, 0);
const ONE_DAY_MS = 86_400_000;

test.describe('Daily Challenge v2 E2E', () => {
  test('shows locked Daily card before Adventure level 3 is completed', async ({ page }) => {
    await seedDailyAppStorage(page, { unlockLevel3: false, nowMs: DAY0_MS });
    await page.goto('/#/');
    await page.waitForSelector('[data-testid="adventure-map"]');

    const card = page.getByTestId('daily-challenge-map-card');
    await expect(card).toBeVisible();
    await expect(card).toHaveAttribute('data-state', 'locked');
    await expect(card).toBeDisabled();
  });

  for (const vp of [
    { width: 360, height: 800 },
    { width: 430, height: 932 },
  ]) {
    test(`unlocked card has zero HUD overlap at ${vp.width}x${vp.height}`, async ({ page }) => {
      await page.setViewportSize(vp);
      await seedDailyAppStorage(page, { unlockLevel3: true, nowMs: DAY0_MS });
      await page.goto('/#/');
      await page.waitForSelector('[data-testid="adventure-map"]');

      const card = page.getByTestId('daily-challenge-map-card');
      await expect(card).toBeVisible();
      await expect(card).toHaveAttribute('data-state', 'new');

      await assertNoHudOverlap(card, [
        page.getByTestId('map-sidebar'),
        page.getByTestId('floating-play-button'),
        page.getByTestId('map-anchor-fab'),
        page.getByTestId('pwa-install-banner'),
      ]);
    });
  }

  test('plays 28/12 puzzle (rule card once), wins 3 stars, updates map card and resets next UTC day', async ({
    page,
  }) => {
    test.slow();
    await page.setViewportSize({ width: 360, height: 800 });
    await seedDailyAppStorage(page, { unlockLevel3: true, nowMs: DAY0_MS });
    await page.goto('/#/');
    await page.waitForSelector('[data-testid="adventure-map"]');

    const card = page.getByTestId('daily-challenge-map-card');
    await expect(card).toHaveAttribute('data-state', 'new');
    await card.click();

    await expect(page).toHaveURL(/.*#\/daily/);
    await expect(page.getByTestId('daily-challenge-screen')).toBeVisible();
    const ruleCard = page.getByTestId('daily-family-rule-card');
    await expect(ruleCard).toBeVisible();
    await expect(ruleCard.getByTestId('daily-family-mini-canvas')).toBeVisible();
    await page.getByTestId('daily-rule-continue-btn').click();
    await expect(ruleCard).toBeHidden();

    const day1Title = await page.getByTestId('daily-screen-title').textContent();
    await expect(page.getByTestId('daily-objective-text')).toBeVisible();
    await expect(page.getByTestId('daily-family-rule-line')).toBeVisible();

    const puzzleIdx = getDailyPuzzleIndex(
      toUtcDateKey(DAY0_MS),
      rawPool.puzzles.length,
      rawPool.epochUtc,
    );
    const puzzle = rawPool.puzzles[puzzleIdx];
    expect(puzzle).toBeDefined();
    if (!puzzle) return;

    const canvas = page.getByTestId('board-canvas');
    await expect(canvas).toBeVisible();
    for (const pt of puzzle.sampleSolution) {
      const box = await canvas.boundingBox();
      expect(box).not.toBeNull();
      if (!box) return;
      const layout = calculateLayout(box.width, box.height, puzzle.nbRow, puzzle.nbCol);
      const px = pointToPixel(pt, layout);
      await page.mouse.click(box.x + px.x, box.y + px.y);
      await page.waitForTimeout(100);
    }

    const modal = page.getByTestId('daily-result-modal');
    await expect(modal).toBeVisible({ timeout: 5000 });
    await expect(modal.getByTestId('star-rating')).toHaveAttribute('data-earned', '3');
    await expect(modal.getByTestId('daily-result-family-chip')).toBeVisible();
    await expect(modal.getByTestId('streak-badge')).toHaveAttribute('data-count', '1');
    await expect(modal.getByTestId('daily-coins-earned')).toContainText('100');
    await expect(modal.getByTestId('daily-utc-countdown')).toBeVisible();
    await expect(modal.getByTestId('daily-share-btn')).toBeVisible();

    await modal.getByTestId('daily-back-to-map-btn').click();
    await expect(page.getByTestId('adventure-map')).toBeVisible();
    await expect(page.getByTestId('daily-challenge-map-card')).toHaveAttribute(
      'data-state',
      'solved',
    );

    // Re-opening same day must NOT re-show rule card for seen family
    await page.getByTestId('daily-challenge-map-card').click();
    await expect(page.getByTestId('daily-challenge-screen')).toBeVisible();
    await expect(page.getByTestId('daily-family-rule-card')).toHaveCount(0);

    await page.addInitScript((nextMs) => {
      (window as { __FAS_DAILY_NOW__?: number }).__FAS_DAILY_NOW__ = nextMs;
    }, DAY0_MS + ONE_DAY_MS);
    await page.goto('/#/');
    await page.reload();
    await page.waitForSelector('[data-testid="adventure-map"]');
    await expect(page.getByTestId('daily-challenge-map-card')).toHaveAttribute('data-state', 'new');

    await page.getByTestId('daily-challenge-map-card').click();
    await expect(page.getByTestId('daily-challenge-screen')).toBeVisible();
    const day2Title = await page.getByTestId('daily-screen-title').textContent();
    expect(day2Title).not.toBe(day1Title);
  });
});
