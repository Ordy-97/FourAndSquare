import { expect, test } from '@playwright/test';
import { setupUnlockedLevels } from './testStorage.js';

test.describe('Salon Libre E2E', () => {
  test('1. Navigates to Salon setup, configures custom names, and launches game', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, 7);
    await page.goto('/#/');
    await page.waitForTimeout(300);

    const loungeTab = page.getByTestId('bottom-nav-lounge');
    await loungeTab.click();
    await expect(page).toHaveURL(/.*#\/lounge/);

    // Initial view is setup screen
    await expect(page.getByTestId('salon-setup-title')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('salon-start-game-btn')).toBeVisible();

    // Enter custom player names
    await page.getByTestId('salon-input-p1').fill('Alice');
    await page.getByTestId('salon-input-p2').fill('Bob');

    // Launch game
    await page.getByTestId('salon-start-game-btn').click();

    // Board view is visible with custom names in HUD
    await expect(page.getByTestId('salon-title')).toHaveText('Local');
    await expect(page.getByTestId('salon-hud-p1-name')).toHaveText('Alice');
    await expect(page.getByTestId('salon-hud-p2-name')).toHaveText('Bob');
    await expect(page.locator('canvas')).toBeVisible();
  });

  test('2. Opens drawer during game, configures Solo vs IA and applies', async ({ page }) => {
    await page.addInitScript(setupUnlockedLevels, 7);
    await page.goto('/#/lounge');
    await expect(page.getByTestId('salon-setup-title')).toBeVisible({ timeout: 10000 });

    // Launch initial game
    await page.getByTestId('salon-start-game-btn').click();
    await expect(page.getByTestId('salon-title')).toBeVisible();

    // Open configuration drawer
    await page.getByTestId('salon-config-btn').click();
    await expect(page.getByTestId('salon-type-ai')).toBeVisible();

    // Select Solo vs IA
    await page.getByTestId('salon-type-ai').click();
    await expect(page.getByText(/Niveau de l'IA/i)).toBeVisible();

    // Click Apply
    await page.getByTestId('salon-apply-btn').click();

    // Mode summary chip should now reflect Solo vs IA
    await expect(page.getByTestId('salon-mode-chip')).toContainText(/Solo vs IA/i);
  });

  test('3. Reset button requires confirmation before resetting', async ({ page }) => {
    await page.addInitScript(setupUnlockedLevels, 7);
    await page.goto('/#/lounge');
    await page.getByTestId('salon-start-game-btn').click();
    await expect(page.getByTestId('salon-title')).toBeVisible();

    // Click restart icon
    await page.getByTestId('salon-restart-btn').click();

    // Confirmation dialog appears
    await expect(page.getByTestId('salon-reset-confirm')).toBeVisible();
    await expect(page.getByTestId('salon-reset-cancel')).toBeVisible();

    // Cancel closes dialog without reset
    await page.getByTestId('salon-reset-cancel').click();
    await expect(page.getByTestId('salon-reset-confirm')).not.toBeVisible();

    // Click again and confirm
    await page.getByTestId('salon-restart-btn').click();
    await page.getByTestId('salon-reset-confirm').click();
    await expect(page.getByTestId('salon-reset-confirm')).not.toBeVisible();

    // Verify lives and coins were not touched
    const ecoStr = await page.evaluate(() => localStorage.getItem('fourandsquare_economy_v1'));
    if (ecoStr) {
      const parsed = JSON.parse(ecoStr);
      expect(parsed.data.lives).toBe(5);
    }
  });
});
