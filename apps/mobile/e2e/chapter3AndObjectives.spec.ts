import { expect, test } from '@playwright/test';
import { clickEndGameContinue } from './endGameHelpers.js';
import { setupUnlockedLevels } from './testStorage.js';

interface FasDebugWindow {
  pointToClient(col: number, row: number): { x: number; y: number } | null;
  triggerGameOver(isVictory: boolean, reason?: string): void;
}

test.describe('Chapter 3, Objectives & Star Calibration E2E', () => {
  test('1. Map displays Chapter 3 and its locked portal', async ({ page }) => {
    // 18 stars from chapter 1 (levels 1-6 completed with 3 stars)
    // Enough to unlock chapter 2, but < 20 stars required for chapter 3 portal
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 7, stars: 3 });
    await page.goto('/#/');
    await page.waitForSelector('[data-testid="adventure-map"]');

    // Verify Chapter 3 header and title
    const chap3Header = page.getByText('Chapitre 3', { exact: true });
    await chap3Header.scrollIntoViewIfNeeded();
    await expect(chap3Header).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('La Traversée des Éléments')).toBeVisible();

    // Verify Chapter 3 Portal is locked and displays requirement
    const portal = page.getByTestId('chapter-section-3').getByTestId('chapter-portal-locked');
    await portal.scrollIntoViewIfNeeded();
    await expect(portal).toBeVisible();
    await expect(portal.getByText('Portail du Chapitre 3')).toBeVisible();
    await expect(portal.getByText(/18\/20/)).toBeVisible();
  });

  test('2. Levels 9, 14, and 15 display correct objective reminder format', async ({ page }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 20, stars: 3 });

    // Level 9: Sprint (visual squares + time gauge "60 s")
    await page.goto('/#/adventure/play/level-9');
    await page.waitForSelector('canvas');
    const reminder9 = page.getByTestId('objective-reminder-line');
    await expect(reminder9).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('total-time-counter')).toContainText('60 s');

    // Level 19: Max squares / chrono turn (camp differential + aria-label "Plus de carrés que l'IA")
    await page.goto('/#/adventure/play/level-19');
    await page.waitForSelector('canvas');
    const reminder19 = page.getByTestId('objective-reminder-line');
    await expect(reminder19).toBeVisible({ timeout: 5000 });
    await expect(reminder19).toHaveAttribute('aria-label', /Plus de carrés/i);
    await expect(page.getByTestId('objective-max-squares')).toBeVisible();

    // Level 15: Point imposé (golden dot visual + aria-label "Point doré")
    await page.goto('/#/adventure/play/level-15');
    await page.waitForSelector('canvas');
    const reminder15 = page.getByTestId('objective-reminder-line');
    await expect(reminder15).toBeVisible({ timeout: 5000 });
    await expect(reminder15).toHaveAttribute('aria-label', /Point doré/i);
    await expect(page.getByTestId('objective-squares-visual')).toBeVisible();
  });

  test('3. Winning Level 10 in 3 moves awards 3 stars', async ({ page }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 10, stars: 3 });
    await page.goto('/#/adventure/play/level-10');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(500);

    // Optimal 3 moves for level 10: (r: 1, c: 2), (r: 3, c: 1), (r: 3, c: 2)
    const moves = [
      { r: 1, c: 2 },
      { r: 3, c: 1 },
      { r: 3, c: 2 },
    ];
    for (const m of moves) {
      const pt = await page.evaluate(
        (target) =>
          (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.pointToClient(
            target.c,
            target.r,
          ),
        { r: m.r, c: m.c },
      );
      expect(pt).not.toBeNull();
      if (pt) await page.mouse.click(pt.x, pt.y);
      await page.waitForTimeout(300);
    }

    // Victory banner appears first -> click Continue -> Victory modal opens and awards 3 stars
    await clickEndGameContinue(page);
    await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('star-filled')).toHaveCount(3);
    await expect(page.getByTestId('star-empty')).toHaveCount(0);
  });

  test('4. Winning a sprint in less than 30s awards 3 stars using page.clock', async ({ page }) => {
    await page.clock.install();
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 10, stars: 3 });
    await page.goto('/#/adventure/play/level-9');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(400);

    // Advance clock by 10 seconds (well under 30s threshold)
    await page.clock.runFor(10000);

    // Trigger victory -> advance past illumination timer under fake clock -> click Continue
    await page.evaluate(() => {
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.triggerGameOver(true);
    });
    await page.clock.runFor(750);
    await clickEndGameContinue(page);

    await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('star-filled')).toHaveCount(3);
    await expect(page.getByTestId('star-empty')).toHaveCount(0);
  });
});
