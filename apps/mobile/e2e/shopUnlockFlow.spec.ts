import { expect, test } from '@playwright/test';
import { setupLocalStorage, setupUnlockedLevels } from './testStorage.js';

test.describe('Shop unlock level 18 & bonus gating', () => {
  test('hides bonuses on level modal and play screen before level 18', async ({ page }) => {
    await page.addInitScript(setupLocalStorage, {
      coins: 500,
      lives: 5,
      shopUnlocked: false,
      bonusInventory: { hint: 2, undo: 2, hourglass: 0, lock: 0, replay: 0 },
    });

    await page.goto('/#/');
    await page.waitForSelector('[data-testid="level-node-1"]');
    await page.getByTestId('level-node-1').click();

    await expect(page.getByTestId('objective-dialog')).toBeVisible();
    await expect(page.getByTestId('level-modal-bonus-section')).not.toBeVisible();
    await expect(page.getByTestId('level-modal-bonus-slot-0')).not.toBeVisible();

    await page.getByTestId('start-level-button').click();
    await page.waitForURL(/.*adventure\/play\/level-1/);
    await page.waitForSelector('canvas');
    await expect(page.getByTestId('in-game-bonus-bar')).not.toBeVisible();
  });

  test('winning level 17 triggers shop unlock tour on bottom nav before opening level 18 modal', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 17, stars: 3 });

    await page.goto('/#/adventure/play/level-17');
    await page.waitForSelector('canvas');

    await page.evaluate(() => {
      // @ts-expect-error dev debug helper
      window.__FAS_DEBUG__?.triggerGameOver?.(true);
    });

    const resultDialog = page.getByTestId('result-dialog');
    await expect(resultDialog).toBeVisible({ timeout: 10000 });

    const nextBtn = page.getByTestId('result-next-level-button');
    await expect(nextBtn).toBeVisible({ timeout: 5000 });
    await nextBtn.click();

    await page.waitForURL(/.*#\//);

    // Shop unlock tour spotlights the Shop tab in the bottom nav BEFORE Level 18 modal opens
    const popoverTitle = page.locator('.driver-popover-title');
    await expect(popoverTitle).toBeVisible({ timeout: 12000 });
    await expect(popoverTitle).toContainText('La Boutique est ouverte');
    await expect(page.getByTestId('objective-dialog')).not.toBeVisible();

    const shopTab = page.getByTestId('bottom-nav-shop');
    await expect(shopTab).toHaveAttribute('data-tour', 'shop-unlock-tab');

    // Completing the tour opens Level 18 modal automatically with bonus slots
    await page.locator('.driver-popover-next-btn').click();
    const objectiveDialog = page.getByTestId('objective-dialog');
    await expect(objectiveDialog).toBeVisible({ timeout: 6000 });
    await expect(objectiveDialog.getByText('Niveau 18')).toBeVisible();
    await expect(page.getByTestId('level-modal-bonus-slot-0')).toBeVisible();
  });
});
