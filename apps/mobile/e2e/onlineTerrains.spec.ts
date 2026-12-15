import { expect, test } from '@playwright/test';
import { initArenaE2eTab, registerPlayer } from './arenaHelpers.js';
import { setupUnlockedLevels } from './testStorage.js';

test.describe('Lot 5 — Online Terrains, Square Sizes & Rectangular Grids (E2E)', () => {
  test('host creates Géant 9x9 2x2+ friendly match via carousel, invites guest, and shows terrain chip', async ({
    context,
  }) => {
    test.slow();
    const channel = `terrains-e2e-${Date.now()}`;
    const host = await context.newPage();
    const guest = await context.newPage();

    await initArenaE2eTab(host, channel, 200);
    await initArenaE2eTab(guest, channel, 200);
    await host.addInitScript(() => {
      window.localStorage.setItem(
        'fas_dev_feature_flags',
        JSON.stringify({ onlineTerrains: true }),
      );
    });
    await guest.addInitScript(() => {
      window.localStorage.setItem(
        'fas_dev_feature_flags',
        JSON.stringify({ onlineTerrains: true }),
      );
    });

    await host.goto('/#/online');
    await expect(host.getByTestId('arena-profile-gate')).toBeVisible({ timeout: 15000 });
    await registerPlayer(host, 'GeantHote', 'astra');

    await expect(host.getByTestId('terrain-carousel')).toBeVisible();
    await host.getByTestId('terrain-card-geant').click();
    await host.getByTestId('arena-create-room-btn').click();

    await expect(host.getByTestId('arena-waiting-lobby')).toBeVisible();
    await expect(host.getByTestId('arena-terrain-chip')).toContainText('Géant');
    await expect(host.getByTestId('arena-terrain-chip')).toContainText('9×9');
    await expect(host.getByTestId('arena-terrain-chip')).toContainText('2×2+');

    const code = (await host.getByTestId('arena-room-code-display').textContent())?.trim() ?? '';
    expect(code).toHaveLength(4);

    await guest.goto(`/?src=invite_friendly&room=${code}&terrain=geant`);
    await expect(guest).toHaveURL(new RegExp(`#/online\\?join=${code}`), { timeout: 10000 });
    await expect(guest.getByTestId('arena-profile-gate')).toHaveAttribute('data-minimal', 'true');
    await guest.getByTestId('arena-pseudo-input').fill('GeantInvite');
    await guest.getByTestId('arena-avatar-cobalt').click();
    await guest.getByTestId('arena-register-btn').click();

    await expect(guest).toHaveURL(new RegExp(`#/arena/play/${code}`), { timeout: 10000 });
    await expect(guest.getByTestId('arena-ready-duel-view')).toBeVisible({ timeout: 10000 });
    await expect(guest.getByTestId('arena-terrain-chip')).toContainText('Géant');
    await expect(guest.getByTestId('arena-terrain-chip')).toContainText('9×9');
    await expect(guest.getByTestId('arena-terrain-chip')).toContainText('2×2+');
  });

  test('10x6 rectangular board enforces >= 44px touch targets on 360px portrait mobile viewport', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.addInitScript(setupUnlockedLevels, 7);
    await page.addInitScript(() => {
      window.localStorage.setItem(
        'fas_dev_feature_flags',
        JSON.stringify({ squareSizes: true, onlineTerrains: true }),
      );
    });

    await page.goto('/#/lounge');
    await page.getByTestId('terrain-card-custom').click();
    await expect(page.getByTestId('custom-terrain-controls')).toBeVisible();

    // Bump default 5x5 custom to 10x6
    for (let i = 0; i < 5; i += 1) {
      await page.getByTestId('custom-rows-inc').click();
    }
    await page.getByTestId('custom-cols-inc').click();
    await page.getByTestId('salon-start-game-btn').click();

    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible({ timeout: 10000 });
    const cellSizeAttr = await canvas.getAttribute('data-cell-size');
    expect(Number(cellSizeAttr)).toBeGreaterThanOrEqual(44);
  });
});
