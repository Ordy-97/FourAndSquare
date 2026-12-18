import { expect, test } from '@playwright/test';

test('opens Profile & Rewards from Map/XP bar, equips unlocked frame, and resets scroll on subpages', async ({
  page,
}) => {
  test.slow();
  await page.addInitScript(() => {
    if (window.sessionStorage.getItem('__profile_e2e_seeded__')) return;
    window.sessionStorage.setItem('__profile_e2e_seeded__', '1');
    window.localStorage.setItem(
      'fas_dev_feature_flags',
      JSON.stringify({ cosmetics: true, account: true, league: true }),
    );
    const cosmeticsRaw = JSON.stringify({
      version: 1,
      data: {
        owned: {
          frame_ch1_ink: { at: 1700000000000, source: 'sanctuary' },
          title_ch1_watcher: { at: 1700000000000, source: 'sanctuary' },
        },
        equipped: {
          frame: null,
          title: null,
          badges: [],
          gridTheme: null,
          pawnSkin: null,
          mascot: [],
          avatar: null,
        },
      },
    });
    window.localStorage.setItem('fourandsquare:cosmetics:v1', cosmeticsRaw);
    window.localStorage.setItem('CapacitorStorage.fourandsquare:cosmetics:v1', cosmeticsRaw);
    const tourSeed = JSON.stringify({
      version: 1,
      data: {
        completedTourIds: [
          'level1-onboarding-v1',
          'map-sanctuary-v1',
          'map-daily-v1',
          'map-league-v1',
          'map-carnet-v1',
          'map-shop-v1',
        ],
        skippedTourIds: [],
        completedStepIds: [],
      },
    });
    window.localStorage.setItem('fourandsquare:tour:v1', tourSeed);
    window.localStorage.setItem('CapacitorStorage.fourandsquare:tour:v1', tourSeed);
    const tutSeed = JSON.stringify({
      version: 1,
      data: { completedStepIds: [], seenIntroKeys: ['level1'], firstLaunchDone: true },
    });
    window.localStorage.setItem('fas_tutorial_v1', tutSeed);
    window.localStorage.setItem('CapacitorStorage.fas_tutorial_v1', tutSeed);
  });

  await page.goto('/#/');
  await expect(page.getByTestId('map-profile-button')).toBeVisible({ timeout: 15000 });
  await page.evaluate(() => window.scrollTo(0, 300));
  await page.getByTestId('map-profile-button').click();

  await expect(page.getByTestId('profile-screen')).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);

  const frameCard = page.getByTestId('cosmetic-card-frame_ch1_ink');
  await expect(frameCard).toHaveAttribute('data-owned', 'true');
  await frameCard.click();
  await expect(frameCard).toHaveAttribute('data-equipped', 'true');

  await expect(page.getByTestId('profile-loadout-tray')).toBeVisible();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByTestId('cosmetic-card-frame_ch1_ink')).toHaveAttribute(
    'data-equipped',
    'true',
    { timeout: 15000 },
  );
  await expect(page.getByTestId('cosmetic-frame-crest')).toBeVisible();
});
