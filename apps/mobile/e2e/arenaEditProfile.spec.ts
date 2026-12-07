import { expect, test, type Page } from '@playwright/test';
import { initArenaE2eTab, registerPlayer } from './arenaHelpers.js';

async function attachSkipSplash(page: Page): Promise<void> {
  await page.addInitScript(() => {
    (window as { __FAS_SKIP_STARTUP_SPLASH__?: boolean }).__FAS_SKIP_STARTUP_SPLASH__ = true;
  });
}

test.describe('Arena Edit Nickname & Avatar (E2E)', () => {
  test('player updates online pseudo and avatar, persists on reload, and host preview reflects it', async ({
    context,
  }) => {
    const channel = `arena-edit-pseudo-${Date.now()}`;
    const host = await context.newPage();
    const guest = await context.newPage();

    await attachSkipSplash(host);
    await attachSkipSplash(guest);
    await initArenaE2eTab(host, channel, 200);
    await initArenaE2eTab(guest, channel, 200);

    await host.goto('/#/arena');
    await registerPlayer(host, 'Alice', 'astra');
    await expect(host.getByTestId('arena-profile-pseudo')).toHaveText('Alice');

    await host.getByTestId('arena-edit-pseudo-btn').click();
    await expect(host.getByTestId('arena-edit-profile-dialog')).toBeVisible();
    await host.getByTestId('arena-edit-pseudo-input').fill('SuperAlice');
    await host.getByTestId('arena-avatar-nova').click();
    await host.getByTestId('arena-save-pseudo-btn').click();

    await expect(host.getByTestId('arena-profile-updated-snackbar')).toBeVisible();
    await expect(host.getByTestId('arena-profile-pseudo')).toHaveText('SuperAlice');

    await host.reload();
    await expect(host.getByTestId('arena-profile-pseudo')).toHaveText('SuperAlice', {
      timeout: 10000,
    });

    await host.getByTestId('online-tab-arena').click();
    await host.getByTestId('arena-step-next-btn').click();
    await host.getByTestId('arena-tier-classic').click();
    await host.getByTestId('arena-create-room-btn').click();
    const code = (await host.getByTestId('arena-room-code-display').textContent())?.trim() ?? '';
    expect(code).toHaveLength(4);

    await guest.goto('/#/arena');
    await registerPlayer(guest, 'Bob', 'cobalt');
    await guest.getByTestId('arena-tab-join').click();
    await guest.getByTestId('arena-join-code-input').fill(code);
    await guest.getByTestId('arena-lookup-btn').click();
    await expect(guest.getByTestId('arena-room-preview')).toContainText('Hôte : SuperAlice');
  });
});
