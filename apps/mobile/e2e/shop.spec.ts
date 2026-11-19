import { expect, test } from '@playwright/test';
import { setupLocalStorage } from './testStorage.js';

test.describe('Shop Screen E2E', () => {
  test('displays catalog, purchases bonus, updates balance, and persists after reload', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, {
      coins: 100,
      lives: 3,
      shopUnlocked: true,
      bonusInventory: { hint: 0, undo: 0, hourglass: 0, lock: 0, replay: 0 },
    });

    await page.goto('/#/shop');
    await page.waitForTimeout(400);

    // Verify header and initial balances
    await expect(page.getByText('Le Comptoir')).toBeVisible();
    await expect(page.getByTestId('shop-coins-balance')).toHaveText('100');
    await expect(page.getByTestId('shop-lives-balance')).toHaveText('3/5');

    await page.screenshot({
      path: 'C:/Users/John Doe/.gemini/antigravity/brain/3a2ad4ee-7821-4f5f-b98a-fea07f394782/shop-mobile.png',
    });

    // Verify sections
    await expect(page.getByText('Bonus unitaires')).toBeVisible();
    await expect(page.getByText('Packs économiques (−15%)')).toBeVisible();
    await expect(page.getByText('Vies', { exact: true })).toBeVisible();

    // Verify initial owned count for Loupe is 0
    await expect(page.getByTestId('shop-owned-bonus_hint')).toContainText('0');

    // Buy Loupe (cost 40)
    const buyHintBtn = page.getByTestId('shop-buy-bonus_hint');
    await expect(buyHintBtn).toBeEnabled();
    await buyHintBtn.click();

    // Success snackbar appears
    await expect(page.getByTestId('shop-success-snackbar')).toBeVisible();

    // Coins updated to 60, owned updated to 1
    await expect(page.getByTestId('shop-coins-balance')).toHaveText('60');
    await expect(page.getByTestId('shop-owned-bonus_hint')).toContainText('1');

    // Items costing more than 60 coins (e.g. Verrou = 70) must now be disabled
    const buyLockBtn = page.getByTestId('shop-buy-bonus_lock');
    await expect(buyLockBtn).toBeDisabled();

    // Persist after page reload
    await page.reload();
    await page.waitForTimeout(400);
    await expect(page.getByTestId('shop-coins-balance')).toHaveText('60');
    await expect(page.getByTestId('shop-owned-bonus_hint')).toContainText('1');
  });

  test('navigates to shop from map sidebar when shop is unlocked', async ({ page }) => {
    await page.addInitScript(setupLocalStorage, {
      coins: 200,
      lives: 5,
      shopUnlocked: true,
    });

    await page.goto('/#/');
    await page.waitForTimeout(500);

    const mapShopBtn = page.getByTestId('map-shop-button');
    await expect(mapShopBtn).toBeVisible();
    await mapShopBtn.click();

    await expect(page).toHaveURL(/.*#\/shop/);
    await expect(page.getByText('Le Comptoir')).toBeVisible();

    // Click back button to return to map
    const backBtn = page.getByTestId('shop-back-button');
    await backBtn.click();
    await expect(page).toHaveURL(/.*#\//);
  });
});
