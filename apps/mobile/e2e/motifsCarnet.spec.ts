import { expect, test } from '@playwright/test';
import { triggerDebugGameOver } from './endGameHelpers.js';
import { setupUnlockedLevels } from './testStorage.js';

test.describe('Lot 1 — Motifs & Carnet E2E', () => {
  test('succeeds a motif in match, sees objective badge fill, opens Carnet and sees filled card', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 11, stars: 1 });
    await page.addInitScript(() => {
      window.localStorage.setItem('fas_dev_feature_flags', JSON.stringify({ motifs: true }));
    });

    await page.goto('/#/');
    await page.waitForSelector('[data-testid="adventure-map"]');

    // Carnet entry is hidden before discovering the first motif
    await expect(page.getByTestId('map-carnet-button')).toHaveCount(0);

    // Open Level 10 modal and verify the 3 star slots + motif popover
    await page.locator('[data-testid="level-node-10"]').scrollIntoViewIfNeeded();
    await page.locator('[data-testid="level-node-10"]').click();
    await expect(page.getByTestId('star-slot-win')).toBeVisible();
    await expect(page.getByTestId('star-slot-motif')).toBeVisible();
    await expect(page.getByTestId('star-slot-challenge')).toBeVisible();

    await page.getByTestId('star-slot-motif').click();
    await expect(page.getByTestId('star-slot-motif-popover')).toBeVisible();
    await page.keyboard.press('Escape');

    // Start Level 3 via URL (cool motif) and win without bonuses
    await page.goto('/#/adventure/play/level-3');
    await page.waitForSelector('[data-testid="objective-motif-badge"]');
    await expect(page.getByTestId('objective-motif-badge')).toHaveAttribute(
      'data-motif-achieved',
      'false',
    );

    await page.waitForTimeout(700);
    await triggerDebugGameOver(page, true);

    await expect(page.getByTestId('objective-motif-badge')).toHaveAttribute(
      'data-motif-achieved',
      'true',
    );
    await expect(page.getByTestId('victory-star-slots')).toBeVisible({ timeout: 8000 });

    // Return to map and verify Carnet button appeared, then open Carnet
    await page.getByTestId('result-close-button').click();
    await page.waitForSelector('[data-testid="adventure-map"]');
    await expect(page.getByTestId('map-carnet-button')).toBeVisible();

    await page.getByTestId('map-carnet-button').click();
    await expect(page).toHaveURL(/.*#\/carnet/);
    await expect(page.getByTestId('carnet-screen')).toBeVisible();
    await expect(page.getByTestId('carnet-card-cool')).toHaveAttribute('data-discovered', 'true');
  });
});
