import { expect, test, type Page } from '@playwright/test';

async function attachArenaChannel(page: Page, channel: string): Promise<void> {
  await page.addInitScript((ch: string) => {
    (globalThis as { __FAS_ARENA_E2E_CHANNEL__?: string }).__FAS_ARENA_E2E_CHANNEL__ = ch;
  }, channel);
}

async function seedExistingProgression(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const eco = {
      version: 2,
      data: {
        xp: 1000,
        coins: 500,
        lives: 5,
        lastLifeLostTimestamp: null,
        completedLevels: {
          '1': { stars: 3, firstWinBonusAwarded: true },
          '2': { stars: 3, firstWinBonusAwarded: true },
          '3': { stars: 3, firstWinBonusAwarded: true },
          '4': { stars: 3, firstWinBonusAwarded: true },
          '5': { stars: 3, firstWinBonusAwarded: true },
        },
        winStreak: 0,
        arenaUnlockSeen: false,
      },
    };
    const raw = JSON.stringify(eco);
    localStorage.setItem('fourandsquare_economy_v1', raw);
    localStorage.setItem('CapacitorStorage.fourandsquare_economy_v1', raw);
  });
}

test.describe('Friendly Online Mode & Invite Link Flow (E2E)', () => {
  test('new visitor via ?src=invite_friendly&room=CODE bypasses first-launch & PWA, plays Friendly match, and sees Découvre l’Aventure', async ({
    context,
  }) => {
    test.slow();
    const channel = `friendly-invite-${Date.now()}-1`;
    const host = await context.newPage();
    const guest = await context.newPage();

    await attachArenaChannel(host, channel);
    await host.addInitScript(() => {
      Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
      window.open = () => null;
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: () => Promise.resolve() },
        configurable: true,
      });
    });

    await host.goto('/#/online');
    await host.getByTestId('arena-pseudo-input').fill('HoteAmical');
    await host.getByTestId('arena-register-btn').click();
    await expect(host.getByTestId('online-tab-friendly')).toHaveAttribute('aria-selected', 'true');
    await host.getByTestId('arena-create-room-btn').click();

    await expect(host.getByTestId('arena-waiting-lobby')).toBeVisible();
    const code = (await host.getByTestId('arena-room-code-display').textContent())?.trim() ?? '';
    expect(code).toHaveLength(4);
    await host.getByTestId('arena-invite-friend-btn').click();
    await expect(host.getByTestId('invite-copied-snackbar')).toBeVisible();

    await attachArenaChannel(guest, channel);
    await guest.goto(`/?src=invite_friendly&room=${code}`);
    await expect(guest).toHaveURL(new RegExp(`#/online\\?join=${code}`), { timeout: 10000 });
    await expect(guest.getByTestId('first-launch-splash')).not.toBeVisible();
    await expect(guest.getByTestId('pwa-install-modal')).not.toBeVisible();
    await expect(guest.getByTestId('online-mode-tabs')).not.toBeVisible();
    await expect(guest.getByTestId('arena-profile-gate')).toHaveAttribute('data-minimal', 'true');
    await expect(guest.getByTestId('arena-avatar-nova')).toBeVisible();

    await guest.getByTestId('arena-pseudo-input').fill('InviteAmis');
    await guest.getByTestId('arena-avatar-nova').click();
    await guest.getByTestId('arena-register-btn').click();

    await expect(guest).toHaveURL(new RegExp(`#/arena/play/${code}`), { timeout: 10000 });
    await expect(guest.getByTestId('arena-ready-btn')).toBeVisible({ timeout: 5000 });
    await expect(host).toHaveURL(new RegExp(`#/arena/play/${code}`), { timeout: 10000 });

    await host.getByTestId('arena-ready-btn').click();
    await guest.getByTestId('arena-ready-btn').click();
    await expect(guest.locator('canvas')).toBeVisible({ timeout: 10000 });

    await host.getByTestId('arena-abandon-btn').click();
    await host.getByTestId('arena-abandon-confirm-btn').click();
    await expect(guest.getByTestId('arena-result-dialog')).toBeVisible({ timeout: 10000 });
    const discoverBtn = guest.getByTestId('arena-discover-adventure-btn');
    await expect(discoverBtn).toBeVisible();
    await discoverBtn.click();
    await expect(guest).toHaveURL(/#\/adventure\/play\/level-1/);
  });

  test('expired/non-existent room invite shows clear unavailable message and Jouer l’Aventure CTA', async ({
    page,
  }) => {
    const channel = `friendly-invite-${Date.now()}-2`;
    await attachArenaChannel(page, channel);
    await page.goto('/?src=invite_friendly&room=ZZZZ');
    await page.getByTestId('arena-pseudo-input').fill('Visiteur');
    await page.getByTestId('arena-register-btn').click();

    await expect(page.getByTestId('invite-room-unavailable')).toBeVisible({ timeout: 10000 });
    await page.getByTestId('invite-play-adventure-btn').click();
    await expect(page).toHaveURL(/#\/adventure\/play\/level-1/);
  });

  test('existing player joining friendly invite keeps local progression intact', async ({
    context,
  }) => {
    const channel = `friendly-invite-${Date.now()}-3`;
    const host = await context.newPage();
    const existing = await context.newPage();

    await attachArenaChannel(host, channel);
    await attachArenaChannel(existing, channel);
    await seedExistingProgression(existing);

    await host.goto('/#/online');
    await host.getByTestId('arena-pseudo-input').fill('AliceF');
    await host.getByTestId('arena-register-btn').click();
    await host.getByTestId('arena-create-room-btn').click();
    const code = (await host.getByTestId('arena-room-code-display').textContent())?.trim() ?? '';

    await existing.goto(`/?src=invite_friendly&room=${code}`);
    await existing.getByTestId('arena-pseudo-input').fill('Vétéran');
    await existing.getByTestId('arena-register-btn').click();
    await expect(existing).toHaveURL(new RegExp(`#/arena/play/${code}`), { timeout: 10000 });

    await host.getByTestId('arena-ready-btn').click();
    await existing.getByTestId('arena-ready-btn').click();
    await expect(existing.locator('canvas')).toBeVisible({ timeout: 10000 });
    await host.getByTestId('arena-abandon-btn').click();
    await host.getByTestId('arena-abandon-confirm-btn').click();
    await expect(existing.getByTestId('arena-result-dialog')).toBeVisible({ timeout: 10000 });

    const storedEcoRaw = await existing.evaluate(() =>
      localStorage.getItem('fourandsquare_economy_v1'),
    );
    const parsedEco = JSON.parse(storedEcoRaw ?? '{}') as {
      data?: { xp?: number; completedLevels?: Record<string, { stars?: number }> };
    };
    expect(parsedEco.data?.xp).toBeGreaterThanOrEqual(1000);
    expect(parsedEco.data?.completedLevels?.['5']?.stars).toBe(3);
    await expect(existing.getByTestId('arena-discover-adventure-btn')).not.toBeVisible();
  });
});
