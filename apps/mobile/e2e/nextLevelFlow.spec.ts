import { expect, test } from '@playwright/test';
import { setupLocalStorage } from './testStorage.js';

interface FasDebugWindow {
  pointToClient(col: number, row: number): { x: number; y: number } | null;
  triggerGameOver(isVictory: boolean, reason?: string): void;
}

test.describe('Next Level & Result Dialog Flow E2E', () => {
  test('1. "Rejouer" restarts level 1', async ({ page }) => {
    await page.addInitScript(setupLocalStorage, {});
    await page.goto('/#/adventure/play/level-1');
    await page.waitForSelector('canvas');

    await page.evaluate(() => {
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.triggerGameOver(true);
    });

    await expect(page.getByTestId('result-dialog')).toBeVisible();
    await page.getByTestId('result-replay-button').click();

    await expect(page.getByTestId('result-dialog')).not.toBeVisible();
    await expect(page).toHaveURL(/.*#\/adventure\/play\/level-1/);
    await expect(page.locator('canvas')).toBeVisible();
  });

  test('2. Close cross returns to map without opening objective dialog', async ({ page }) => {
    await page.addInitScript(setupLocalStorage, {});
    await page.goto('/#/adventure/play/level-1');
    await page.waitForSelector('canvas');

    await page.evaluate(() => {
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.triggerGameOver(true);
    });

    await expect(page.getByTestId('result-dialog')).toBeVisible();
    await page.getByTestId('result-close-button').click();

    await expect(page).toHaveURL(/.*#\//);
    await page.waitForTimeout(1000);
    await expect(page.getByTestId('objective-dialog')).not.toBeVisible();
  });

  test('3. Locked portal case: scrolls and highlights portal without opening objective dialog', async ({
    page,
  }) => {
    const completedLevels = {
      '1': { stars: 1, firstWinBonusAwarded: true },
      '2': { stars: 1, firstWinBonusAwarded: true },
      '3': { stars: 1, firstWinBonusAwarded: true },
      '4': { stars: 1, firstWinBonusAwarded: true },
      '5': { stars: 1, firstWinBonusAwarded: true },
    };
    await page.addInitScript(setupLocalStorage, { completedLevels, coins: 50 });
    await page.goto('/#/adventure/play/level-6');
    await page.waitForSelector('canvas');

    await page.evaluate(() => {
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.triggerGameOver(true);
    });

    await expect(page.getByTestId('result-dialog')).toBeVisible();
    await page.getByTestId('result-next-level-button').click();

    await expect(page).toHaveURL(/.*#\//);
    const portal = page.getByTestId('chapter-section-2').getByTestId('chapter-portal-locked');
    await expect(portal).toBeVisible();
    await page.waitForTimeout(1000);
    await expect(page.getByTestId('objective-dialog')).not.toBeVisible();
  });

  test('4. Last content level displays "Voir ma progression" and navigates to ComingSoonBanner', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, {});
    await page.goto('/#/adventure/play/level-32');
    await page.waitForSelector('canvas');

    await page.evaluate(() => {
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.triggerGameOver(true);
    });

    await expect(page.getByTestId('result-dialog')).toBeVisible();
    await expect(page.getByTestId('result-view-progress-button')).toBeVisible();
    await expect(page.getByTestId('result-next-level-button')).not.toBeVisible();

    await page.getByTestId('result-view-progress-button').click();
    await expect(page).toHaveURL(/.*#\//);
    await expect(page.getByTestId('coming-soon-banner')).toBeVisible();
  });

  test('5. Replaying old level: pawn remains on active level and next opens active level 3 objective', async ({
    page,
  }) => {
    const completedLevels = {
      '1': { stars: 3, firstWinBonusAwarded: true },
      '2': { stars: 2, firstWinBonusAwarded: true },
    };
    await page.addInitScript(setupLocalStorage, { completedLevels });
    await page.goto('/#/adventure/play/level-1');
    await page.waitForSelector('canvas');

    await page.evaluate(() => {
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.triggerGameOver(true);
    });

    await expect(page.getByTestId('result-dialog')).toBeVisible();
    await page.getByTestId('result-next-level-button').click();

    await expect(page).toHaveURL(/.*#\//);

    // Objective dialog for Level 3 opens
    await expect(page.getByTestId('objective-dialog')).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('objective-dialog').getByText('Niveau 3')).toBeVisible();

    // Pawn is on active level (Level 3)
    const pawnOnLevel3 = page
      .locator('[data-testid="level-node-3"]')
      .locator('..')
      .getByTestId('player-pawn');
    await expect(pawnOnLevel3).toBeVisible();
    const pawnOnLevel2 = page
      .locator('[data-testid="level-node-2"]')
      .locator('..')
      .getByTestId('player-pawn');
    await expect(pawnOnLevel2).not.toBeVisible();
  });
});
