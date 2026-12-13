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
    await expect(page.getByText(/^v\d+\.\d+\.\d+/)).toBeVisible();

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

  test('exposes /privacy.html outside SW and prefilled delete-data mailto link', async ({
    page,
  }) => {
    await page.addInitScript(setupLocalStorage, {});
    await page.addInitScript(() => {
      localStorage.setItem('fas_push_device_id', 'e2e-device-123');
      const arenaPayload = JSON.stringify({
        version: 1,
        data: {
          sessionToken: 'e2e-tok',
          playerId: 'e2e-player-456',
          pseudo: 'TestPlayer',
          avatarSeed: 'astra',
          activeRoomCode: null,
          mutedOpponent: false,
        },
      });
      localStorage.setItem('fourandsquare_arena_v1', arenaPayload);
      localStorage.setItem('CapacitorStorage.fourandsquare_arena_v1', arenaPayload);
    });

    await page.goto('/#/settings');
    const privacyLink = page.getByTestId('settings-privacy-link');
    await expect(privacyLink).toHaveAttribute('href', '/privacy.html');

    const deleteLink = page.getByTestId('settings-delete-data-link');
    await expect(deleteLink).toHaveAttribute('href', /mailto:don6ordy@gmail\.com\?subject=/);
    const mailtoHref = (await deleteLink.getAttribute('href')) ?? '';
    const decoded = decodeURIComponent(mailtoHref);
    expect(decoded).toContain('e2e-device-123');
    expect(decoded).toContain('e2e-player-456');
    expect(decoded).toContain('TestPlayer');

    const res = await page.request.get('/privacy.html');
    expect(res.ok()).toBe(true);
    const html = await res.text();
    expect(html).toContain('Politique de confidentialité de FourAndSquare');

    await page.getByTestId('settings-lang-en').click();
    await expect(privacyLink).toHaveAttribute('href', '/privacy-en.html');

    const resEn = await page.request.get('/privacy-en.html');
    expect(resEn.ok()).toBe(true);
    const htmlEn = await resEn.text();
    expect(htmlEn).toContain('FourAndSquare Privacy Policy');
  });
});
