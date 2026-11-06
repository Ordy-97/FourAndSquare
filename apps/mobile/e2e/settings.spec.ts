import { expect, test } from '@playwright/test';
import { setupLocalStorage } from './testStorage.js';

test.describe('Settings Screen E2E', () => {
  test('navigates to settings, toggles options, changes language, and resets tour', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, {});
    await page.goto('/#/');
    await page.waitForTimeout(500);

    const settingsBtn = page.getByTestId('top-bar-settings-button');
    await expect(settingsBtn).toBeVisible({ timeout: 5000 });
    await settingsBtn.click();

    await expect(page).toHaveURL(/.*#\/settings/);
    const title = page.getByRole('heading', { level: 1 });
    await expect(title).toHaveText('Paramètres');
    await expect(page.getByText('Audio et vibrations')).toBeVisible();

    const soundSwitch = page.getByTestId('settings-sound-switch').locator('input');
    await expect(soundSwitch).toBeChecked();
    await soundSwitch.click();
    await expect(soundSwitch).not.toBeChecked();

    const enBtn = page.getByTestId('settings-lang-en');
    await enBtn.click();

    await expect(title).toHaveText('Settings');
    await expect(page.getByText('Audio & Haptics')).toBeVisible();
    await expect(page.getByText('Release 1 (v1.0.0)')).toBeVisible();

    const frBtn = page.getByTestId('settings-lang-fr');
    await frBtn.click();
    await expect(title).toHaveText('Paramètres');

    const resetTourBtn = page.getByTestId('settings-reset-tour-button');
    await resetTourBtn.click();
    await expect(page.getByTestId('settings-reset-success-alert')).toBeVisible();

    const backBtn = page.getByTestId('settings-back-button');
    await backBtn.click();
    await expect(page).toHaveURL(/.*#\//);
  });

  test('persists user settings across page reload', async ({ page }) => {
    await page.addInitScript(setupLocalStorage, {});
    await page.goto('/#/settings');
    await page.waitForTimeout(500);

    const soundSwitch = page.getByTestId('settings-sound-switch').locator('input');
    await expect(soundSwitch).toBeChecked();
    await soundSwitch.click();
    await expect(soundSwitch).not.toBeChecked();

    const cbSwitch = page.getByTestId('settings-colorblind-switch').locator('input');
    await expect(cbSwitch).not.toBeChecked();
    await cbSwitch.click();
    await expect(cbSwitch).toBeChecked();

    const enBtn = page.getByTestId('settings-lang-en');
    await enBtn.click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Settings');

    // Reload page to verify persistence
    await page.reload();
    await page.waitForTimeout(500);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Settings');
    await expect(page.getByTestId('settings-sound-switch').locator('input')).not.toBeChecked();
    await expect(page.getByTestId('settings-colorblind-switch').locator('input')).toBeChecked();
  });
});
