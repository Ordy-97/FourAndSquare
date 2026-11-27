import { expect, test } from '@playwright/test';
import { setupLocalStorage } from './testStorage.js';

test.describe('Shop Screen E2E', () => {
  test('displays counter design, switches x1/x3, purchases with inline confirm, and persists', async ({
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

    await expect(page.getByText('Le Comptoir')).toBeVisible();
    await expect(page.getByTestId('shop-back-button')).toBeVisible();
    await expect(page.getByTestId('economy-coins-indicator')).toHaveText('100');
    await expect(page.getByTestId('economy-lives-indicator')).toContainText('3/5');
    await expect(page.getByTestId('shop-inventory-strip')).toBeVisible();
    await expect(page.getByText('Bonus Tactiques')).toBeVisible();
    await expect(page.getByText('Vies Aventure')).toBeVisible();
    await expect(page.getByTestId('shop-owned-bonus_hint')).toHaveText('×0');

    await page.screenshot({
      path: 'C:/Users/John Doe/.gemini/antigravity/brain/3a2ad4ee-7821-4f5f-b98a-fea07f394782/shop-mobile.png',
    });

    // Switch to Pack Stratège x3 and verify pack pricing
    await page.getByTestId('shop-mode-x3').click();
    await expect(page.getByTestId('shop-buy-pack_hint_3')).toBeVisible();
    await expect(page.getByTestId('shop-buy-pack_hint_3')).toContainText('102');
    await page.getByTestId('shop-mode-x1').click();

    // 2-step inline confirmation purchase for Loupe (40 coins)
    const buyHintBtn = page.getByTestId('shop-buy-bonus_hint');
    await expect(buyHintBtn).toBeEnabled();
    await buyHintBtn.click();
    await expect(buyHintBtn).toContainText('Confirmer');
    await buyHintBtn.click();

    await expect(page.getByTestId('shop-success-snackbar')).toBeVisible();
    await expect(page.getByTestId('economy-coins-indicator')).toHaveText('60');
    await expect(page.getByTestId('shop-owned-bonus_hint')).toHaveText('×1');
    await expect(page.getByTestId('shop-bag-hint')).toContainText('×1');

    // Verrou (70 coins) must now be disabled
    await expect(page.getByTestId('shop-buy-bonus_lock')).toBeDisabled();

    // Persist after page reload
    await page.reload();
    await page.waitForTimeout(400);
    await expect(page.getByTestId('economy-coins-indicator')).toHaveText('60');
    await expect(page.getByTestId('shop-owned-bonus_hint')).toHaveText('×1');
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

    await page.getByTestId('shop-back-button').click();
    await expect(page).toHaveURL(/.*#\//);
  });
});
