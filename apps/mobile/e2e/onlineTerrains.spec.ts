import { expect, test } from '@playwright/test';
import { initArenaE2eTab, playTurn, registerPlayer } from './arenaHelpers.js';
import { setupUnlockedLevels } from './testStorage.js';

test.describe('Lot 5 — Online Terrains, Square Sizes & Rectangular Grids (E2E)', () => {
  test('host creates Géant 9x9 2x2 friendly match via carousel, invites guest, and plays with 2x2 max rule', async ({
    context,
  }) => {
    test.slow();
    const channel = `terrains-e2e-${Date.now()}`;
    const host = await context.newPage();
    const guest = await context.newPage();

    await initArenaE2eTab(host, channel, 200);
    await initArenaE2eTab(guest, channel, 200);
    for (const page of [host, guest]) {
      await page.addInitScript(() => {
        window.localStorage.setItem(
          'fas_dev_feature_flags',
          JSON.stringify({ onlineTerrains: true }),
        );
      });
    }

    await host.goto('/#/online');
    await expect(host.getByTestId('arena-profile-gate')).toBeVisible({ timeout: 15000 });
    await registerPlayer(host, 'GeantHote', 'astra');

    await expect(host.getByTestId('terrain-carousel')).toBeVisible();
    await expect(host.getByTestId('terrain-card-eclair')).toHaveCount(0);
    await expect(host.getByTestId('terrain-card-classique')).toHaveCount(0);
    await host.getByTestId('terrain-card-geant').click();
    await host.getByTestId('arena-create-room-btn').click();

    await expect(host.getByTestId('arena-waiting-lobby')).toBeVisible();
    await expect(host.getByTestId('arena-terrain-chip')).toContainText('Géant');
    await expect(host.getByTestId('arena-terrain-chip')).toContainText('9×9');
    await expect(host.getByTestId('arena-terrain-chip')).toContainText('2×2');
    await expect(host.getByTestId('arena-terrain-chip')).not.toContainText('2×2+');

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
    await expect(guest.getByTestId('arena-terrain-chip')).toContainText('2×2');
    await expect(guest.getByTestId('arena-terrain-chip')).not.toContainText('2×2+');

    await host.getByTestId('arena-ready-btn').click();
    await guest.getByTestId('arena-ready-btn').click();
    await expect(host.getByTestId('arena-match-terrain-chip')).toContainText('9×9 · 2×2');
    await expect(guest.getByTestId('arena-match-terrain-chip')).toContainText('9×9 · 2×2');

    // Forming a 3x3 square on Géant (2x2 max) awards 0 points
    await playTurn(host, 'player1', 0, 0);
    await playTurn(guest, 'player2', 8, 8);
    await playTurn(host, 'player1', 3, 0);
    await playTurn(guest, 'player2', 8, 7);
    await playTurn(host, 'player1', 0, 3);
    await playTurn(guest, 'player2', 7, 8);
    await playTurn(host, 'player1', 3, 3);
    await expect(host.getByTestId('arena-score-player1')).toHaveText('0');
  });

  test('host creates staked Arena Géant 9x9 2x2 match, guest joins via #/arena?join=CODE, and plays 9x9', async ({
    context,
  }) => {
    test.slow();
    const channel = `terrains-arena-${Date.now()}`;
    const host = await context.newPage();
    const guest = await context.newPage();

    await initArenaE2eTab(host, channel, 200);
    await initArenaE2eTab(guest, channel, 200);
    for (const page of [host, guest]) {
      await page.addInitScript(() => {
        window.localStorage.setItem(
          'fas_dev_feature_flags',
          JSON.stringify({ onlineTerrains: true }),
        );
      });
    }

    await host.goto('/#/arena');
    await registerPlayer(host, 'AreneHote', 'astra');
    await host.getByTestId('online-tab-arena').click();
    await expect(host.getByTestId('terrain-card-eclair')).toHaveCount(0);
    await expect(host.getByTestId('terrain-card-classique')).toHaveCount(0);
    await expect(host.getByTestId('terrain-card-custom')).toHaveCount(0);

    await host.getByTestId('terrain-card-geant').click();
    await host.getByTestId('arena-step-next-btn').click();
    await expect(host.getByTestId('arena-rules-summary')).toContainText('Géant · 9×9 · 2×2');
    await host.getByTestId('arena-tier-classic').click();
    await host.getByTestId('arena-create-room-btn').click();

    await expect(host.getByTestId('arena-waiting-lobby')).toBeVisible();
    await expect(host.getByTestId('arena-terrain-chip')).toContainText('Géant · 9×9 · 2×2');
    const code = (await host.getByTestId('arena-room-code-display').textContent())?.trim() ?? '';

    await guest.goto(`/#/arena?join=${code}&terrain=geant`);
    await registerPlayer(guest, 'AreneInvite', 'cobalt');
    await expect(guest.getByTestId('online-tab-arena')).toHaveAttribute('aria-selected', 'true');
    await expect(guest.getByTestId('arena-room-preview')).toBeVisible({ timeout: 10000 });
    await expect(guest.getByTestId('arena-terrain-chip')).toContainText('Géant · 9×9 · 2×2');

    await guest.getByTestId('arena-join-confirm-btn').click();

    await expect(host).toHaveURL(new RegExp(`#/arena/play/${code}`), { timeout: 10000 });
    await expect(guest).toHaveURL(new RegExp(`#/arena/play/${code}`), { timeout: 10000 });
    await host.getByTestId('arena-ready-btn').click();
    await guest.getByTestId('arena-ready-btn').click();

    await expect(host.getByTestId('arena-match-terrain-chip')).toContainText('9×9 · 2×2');
    await expect(guest.locator('canvas')).toBeVisible({ timeout: 10000 });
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

    // Bump default 8x8 custom to 10x6
    await page.getByTestId('custom-rows-inc').click();
    await page.getByTestId('custom-rows-inc').click();
    await page.getByTestId('custom-cols-dec').click();
    await page.getByTestId('custom-cols-dec').click();
    await page.getByTestId('salon-start-game-btn').click();

    const canvas = page.locator('canvas').first();
    await expect(canvas).toBeVisible({ timeout: 10000 });
    const cellSizeAttr = await canvas.getAttribute('data-cell-size');
    expect(Number(cellSizeAttr)).toBeGreaterThanOrEqual(44);
  });
});
