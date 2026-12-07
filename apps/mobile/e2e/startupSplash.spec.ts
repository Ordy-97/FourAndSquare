import { expect, test, type Page } from '@playwright/test';

async function seedReturningPlayer(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const tut = JSON.stringify({
      version: 1,
      data: {
        completedStepIds: [],
        seenIntroKeys: ['level1-welcome'],
        seenRuleVariants: [],
        firstLaunchDone: true,
      },
    });
    localStorage.setItem('fas_tutorial_v1', tut);
    localStorage.setItem('CapacitorStorage.fas_tutorial_v1', tut);
    localStorage.setItem('pwa_install_dismissed', '1');
  });
}

test.describe('Universal 3s Startup Splash Gate (E2E)', () => {
  test('1. Opening /#/ shows ~3s logo splash then lands on Adventure map', async ({ page }) => {
    await seedReturningPlayer(page);
    await page.goto('/#/');

    const splash = page.getByTestId('app-startup-splash');
    await expect(splash).toBeVisible({ timeout: 2000 });
    await expect(page.getByText('FourAndSquare')).toBeVisible();

    await page.waitForTimeout(1500);
    await expect(splash).toBeVisible();
    await expect(page.getByTestId('level-node-1')).not.toBeVisible();

    await expect(page.getByTestId('level-node-1')).toBeVisible({ timeout: 5000 });
    await expect(splash).not.toBeVisible();
  });

  test('2. Opening /#/online shows ~3s logo splash then lands directly on Online screen', async ({
    page,
  }) => {
    await seedReturningPlayer(page);
    await page.goto('/#/online');

    const splash = page.getByTestId('app-startup-splash');
    await expect(splash).toBeVisible({ timeout: 2000 });
    await expect(page.getByTestId('arena-profile-gate')).not.toBeVisible();

    await expect(page.getByTestId('arena-profile-gate')).toBeVisible({ timeout: 6000 });
    await expect(page).toHaveURL(/#\/online/);
  });

  test('3. Opening /#/lounge shows ~3s logo splash then lands directly on Partie libre', async ({
    page,
  }) => {
    await seedReturningPlayer(page);
    await page.goto('/#/lounge');

    const splash = page.getByTestId('app-startup-splash');
    await expect(splash).toBeVisible({ timeout: 2000 });

    await expect(page.getByTestId('salon-setup-title')).toBeVisible({ timeout: 6000 });
    await expect(page).toHaveURL(/#\/lounge/);
  });

  test('4. Opening /?src=invite_friendly&room=ZZZZ shows ~3s splash then routes to join URL', async ({
    page,
  }) => {
    await page.goto('/?src=invite_friendly&room=ZZZZ');

    const splash = page.getByTestId('app-startup-splash');
    await expect(splash).toBeVisible({ timeout: 2000 });

    await expect(page).toHaveURL(/#\/online\?join=ZZZZ&invite=1/, { timeout: 6000 });
    await expect(page.getByTestId('arena-profile-gate')).toBeVisible({ timeout: 5000 });
  });

  test('5. SPA navigation does not re-trigger splash, while reload shows splash again', async ({
    page,
  }) => {
    await seedReturningPlayer(page);
    await page.goto('/#/');

    const splash = page.getByTestId('app-startup-splash');
    await expect(page.getByTestId('level-node-1')).toBeVisible({ timeout: 6000 });

    await page.getByTestId('bottom-nav-lounge').click();
    await expect(page).toHaveURL(/#\/lounge/);
    await expect(splash).not.toBeVisible();
    await expect(page.getByTestId('salon-setup-title')).toBeVisible({ timeout: 5000 });

    await page.reload();
    await expect(splash).toBeVisible({ timeout: 2000 });
    await expect(page.getByTestId('salon-setup-title')).toBeVisible({ timeout: 6000 });
  });
});
