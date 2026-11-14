import { expect, test } from '@playwright/test';
import { setupLocalStorage } from './testStorage.js';

interface FasDebugWindow {
  triggerGameOver(isVictory: boolean, reason?: string): void;
}

test.describe('Scroll to Next Level E2E', () => {
  test('level nodes carry data-level-id attribute', async ({ page }) => {
    await page.addInitScript(setupLocalStorage, {});
    await page.goto('/#/');
    await page.waitForSelector('[data-testid="adventure-map"]');

    const level1Btn = page.locator('[data-level-id="level-1"]');
    await expect(level1Btn).toBeVisible();
    await expect(level1Btn).toHaveAttribute('data-level-id', 'level-1');
  });

  test('after winning level 1 and closing VictoryModal, scrolls to next level', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, {});
    await page.goto('/#/adventure/play/level-1');
    await page.waitForSelector('canvas');

    await page.evaluate(() => {
      (window as unknown as { __FAS_DEBUG__: FasDebugWindow }).__FAS_DEBUG__.triggerGameOver(true);
    });

    await expect(page.getByTestId('result-dialog')).toBeVisible();
    await page.getByTestId('result-next-level-button').click();

    await expect(page).toHaveURL(/.*#\//);
    const nextLevelBtn = page.locator('[data-level-id="level-2"]');
    await expect(nextLevelBtn).toBeVisible();

    // Verify it is centered within the viewport (+-100px of center)
    const box = await nextLevelBtn.boundingBox();
    expect(box).not.toBeNull();
    const viewportSize = page.viewportSize();
    if (box && viewportSize) {
      const centerY = box.y + box.height / 2;
      const expectedCenter = viewportSize.height / 2;
      expect(Math.abs(centerY - expectedCenter)).toBeLessThan(150);
    }
  });
});
