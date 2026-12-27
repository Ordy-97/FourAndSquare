import { expect, test } from '@playwright/test';
import { setupUnlockedLevels } from './testStorage.js';

test.describe('Dark Mode E2E', () => {
  test('switches between Dark, Light, and Auto modes, updates DOM/meta, and persists across screens', async ({
    page,
  }) => {
    await page.addInitScript(setupUnlockedLevels, { upToLevel: 20, stars: 3 });
    await page.goto('/#/');
    await page.waitForTimeout(400);
    await page.getByTestId('top-bar-settings-button').click();
    await expect(page).toHaveURL(/.*#\/settings/);

    const html = page.locator('html');
    const themeMeta = page.locator('meta[name="theme-color"]');

    // Switch to Dark mode
    await page.getByTestId('settings-theme-dark').click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(themeMeta).toHaveAttribute('content', '#0E111B');
    const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(darkBg).toBe('rgb(14, 17, 27)');

    // Persist across page reload (including anti-FOUC bootstrap)
    await page.reload();
    await page.waitForTimeout(400);
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(themeMeta).toHaveAttribute('content', '#0E111B');

    // Verify across main screens: Map -> Lounge (with Canvas) -> Shop
    await page.getByTestId('settings-back-button').click();
    await expect(page).toHaveURL(/.*#\//);
    await expect(html).toHaveAttribute('data-theme', 'dark');

    await page.getByTestId('bottom-nav-lounge').click();
    await expect(page).toHaveURL(/.*#\/lounge/);
    await page.getByTestId('salon-start-game-btn').click();
    await expect(page.locator('canvas')).toBeVisible();
    await expect(html).toHaveAttribute('data-theme', 'dark');

    await page.goto('/#/shop');
    await expect(page.getByText('Boutique').first()).toBeVisible();
    await expect(html).toHaveAttribute('data-theme', 'dark');

    // Switch back to Light mode
    await page.goto('/#/settings');
    await page.getByTestId('settings-theme-light').click();
    await expect(html).toHaveAttribute('data-theme', 'light');
    await expect(themeMeta).toHaveAttribute('content', '#FDFDF8');
    const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(lightBg).toBe('rgb(253, 253, 248)');
  });

  test('follows system color scheme when set to Auto (system)', async ({ page }) => {
    await page.addInitScript(setupUnlockedLevels, 7);
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/#/settings');
    await page.waitForTimeout(400);

    const html = page.locator('html');
    await page.getByTestId('settings-theme-system').click();
    await expect(html).toHaveAttribute('data-theme', 'dark');

    await page.emulateMedia({ colorScheme: 'light' });
    await expect(html).toHaveAttribute('data-theme', 'light');
  });
});
