import { expect, test } from '@playwright/test';

test.describe('Lot 6 — Account & Reminders', () => {
  test('renders account section in Settings when account flag is enabled', async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('fas_dev_feature_flags', JSON.stringify({ account: true }));
    });
    await page.goto('/#/settings');
    await expect(page.getByTestId('settings-account-section')).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId('settings-link-google')).toBeVisible();
    await expect(page.getByTestId('settings-existing-account')).toBeVisible();
  });
});
