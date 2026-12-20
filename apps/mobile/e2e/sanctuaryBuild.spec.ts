import { expect, test } from '@playwright/test';
import { triggerDebugGameOver } from './endGameHelpers.js';
import { setupUnlockedLevels } from './testStorage.js';

test.describe('Lot 2 — Sanctuaries Build & Flow E2E', () => {
  test('wins level, sees stone chip, watches tier build, continues to next level modal, and opens sanctuary page', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 3, stars: 1 });
    await page.addInitScript(() => {
      window.localStorage.setItem(
        'fas_dev_feature_flags',
        JSON.stringify({ motifs: true, sanctuaries: true }),
      );
    });

    await page.goto('/#/adventure/play/level-3');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(600);
    await triggerDebugGameOver(page, true);

    await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 8000 });
    await expect(page.getByTestId('result-stones-pill')).toBeVisible();
    await expect(page.getByTestId('result-stones-pill')).toContainText('+4 pierres');

    await page.getByTestId('result-next-level-button').click();
    await expect(page).toHaveURL(/.*#\//);

    // Build phase triggers tier 1 sheet on map after tokens flight + build rise
    await expect(page.getByTestId('sanctuary-tier-sheet')).toBeVisible({ timeout: 10000 });
    await page.getByTestId('build-continue-button').click();

    // After sheet closes, pawn moves to level 4 and objective modal opens
    await expect(page.getByTestId('objective-dialog')).toBeVisible({ timeout: 8000 });
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('objective-dialog')).not.toBeVisible();

    // Open Chapter 1 sanctuary from map card (3 stars + 1 bronze = 4 stones -> Tier 1 built (2) + 2 left)
    const sanctuaryBtn = page.getByTestId('chapter-sanctuary-1');
    await sanctuaryBtn.scrollIntoViewIfNeeded();
    await expect(sanctuaryBtn).toHaveAttribute('data-built-tiers', '1');
    await sanctuaryBtn.click();

    await expect(page).toHaveURL(/.*#\/sanctuary\/chapter-1/);
    await expect(page.getByTestId('sanctuary-screen')).toBeVisible();
    await expect(page.getByTestId('sanctuary-tier-row-1')).toHaveAttribute('data-state', 'built');
    await expect(page.getByTestId('sanctuary-tier-row-2')).toHaveAttribute('data-state', 'current');
    await expect(page.getByTestId('sanctuary-tier-row-2')).toContainText('2 / 3');
    await expect(page.getByTestId('sanctuary-replay-button')).toContainText(
      'Revoir la dernière construction',
    );
  });

  test('can skip build sequence immediately with Passer and see skip toast', async ({ page }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 3, stars: 1 });
    await page.addInitScript(() => {
      window.localStorage.setItem(
        'fas_dev_feature_flags',
        JSON.stringify({ motifs: true, sanctuaries: true }),
      );
    });

    await page.goto('/#/adventure/play/level-3');
    await page.waitForSelector('canvas');
    await page.waitForTimeout(600);
    await triggerDebugGameOver(page, true);

    await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 8000 });
    await page.getByTestId('result-next-level-button').click();

    await expect(page.getByTestId('build-skip-button')).toBeVisible({ timeout: 5000 });
    await page.getByTestId('build-skip-button').click();

    await expect(page.getByTestId('build-skip-toast')).toBeVisible({ timeout: 3000 });
    await expect(page.getByTestId('objective-dialog')).toBeVisible({ timeout: 6000 });
  });
});
