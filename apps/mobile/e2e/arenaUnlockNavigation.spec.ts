import { expect, test } from '@playwright/test';
import { triggerDebugGameOver } from './endGameHelpers.js';
import { setupLocalStorage } from './testStorage.js';

test.describe('Arena Unlock Modal Navigation E2E', () => {
  test('clicking "Découvrir l\'Arène" navigates to /arena', async ({ page }) => {
    await page.addInitScript(setupLocalStorage, { xp: 2310, lives: 5, arenaUnlockSeen: false });
    await page.goto('/#/adventure/play/level-22');
    await page.waitForSelector('canvas');

    await triggerDebugGameOver(page, true);

    await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 5000 });
    await page.getByTestId('result-next-level-button').click();

    await expect(page.getByTestId('arena-unlock-dialog')).toBeVisible();
    await expect(page.getByText('Arène débloquée !')).toBeVisible();

    await page.getByTestId('arena-unlock-confirm-button').click();
    await expect(page.getByTestId('arena-unlock-dialog')).not.toBeVisible();
    await expect(page).toHaveURL(/.*#\/online/);
    await expect(page.getByTestId('bottom-nav-arena')).toBeVisible();
  });

  test('clicking "Plus tard" navigates back to Map /', async ({ page }) => {
    await page.addInitScript(setupLocalStorage, { xp: 2310, lives: 5, arenaUnlockSeen: false });
    await page.goto('/#/adventure/play/level-22');
    await page.waitForSelector('canvas');

    await triggerDebugGameOver(page, true);

    await expect(page.getByTestId('result-dialog')).toBeVisible({ timeout: 5000 });
    await page.getByTestId('result-next-level-button').click();

    await expect(page.getByTestId('arena-unlock-dialog')).toBeVisible();
    await page.getByTestId('arena-unlock-later-button').click();

    await expect(page.getByTestId('arena-unlock-dialog')).not.toBeVisible();
    await expect(page).toHaveURL(/.*#\//);
  });
});
