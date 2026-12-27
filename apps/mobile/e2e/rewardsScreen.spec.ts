import { expect, test } from '@playwright/test';

test('opens rewards screen from map icon and opens a ready chest', async ({ page }) => {
  await page.addInitScript(() => {
    (window as { __FAS_SKIP_STARTUP_SPLASH__?: boolean }).__FAS_SKIP_STARTUP_SPLASH__ = true;
    const now = Date.now();
    const d = new Date(now);
    const dayKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    window.localStorage.setItem(
      'fas_dev_feature_flags',
      JSON.stringify({ rewards: true, cosmetics: true, discovery: false }),
    );
    const tutRaw = JSON.stringify({
      version: 1,
      data: { completedStepIds: [], seenIntroKeys: ['level1'], firstLaunchDone: true },
    });
    window.localStorage.setItem('fas_tutorial_v1', tutRaw);
    window.localStorage.setItem('CapacitorStorage.fas_tutorial_v1', tutRaw);
    const tourRaw = JSON.stringify({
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
    window.localStorage.setItem('fourandsquare:tour:v1', tourRaw);
    window.localStorage.setItem('CapacitorStorage.fourandsquare:tour:v1', tourRaw);
    const rewardsRaw = JSON.stringify({
      version: 1,
      data: {
        lastSeenDayKey: dayKey,
        dailyGift: {
          nextDayIndex: 2,
          lastClaimDayKey: dayKey,
          lastClaimedDayIndex: 1,
          lastClaimedDoubled: false,
        },
        chests: {
          slots: [
            {
              id: 'ready-1',
              kind: 'bois',
              source: 'adventure',
              sourceId: 'adv-1',
              earnedAt: now - 1_200_000,
              startedAt: now - 1_200_000,
              durationMs: 900_000,
              readyAt: now - 300_000,
            },
          ],
          reserve: null,
          earnedSourceIds: ['adv-1'],
          openedChestIds: [],
          announcedReadyChestIds: ['ready-1'],
          recentOpenedResults: [],
        },
        quests: { dayKey, items: [], processedEventIds: [], dailyChestClaimed: false },
      },
    });
    window.localStorage.setItem('fourandsquare:rewards:v1', rewardsRaw);
    window.localStorage.setItem('CapacitorStorage.fourandsquare:rewards:v1', rewardsRaw);
  });

  await page.goto('/#/');
  await expect(page.getByTestId('map-rewards-button')).toBeVisible({ timeout: 10000 });
  await expect(page.getByTestId('map-rewards-button')).toHaveAttribute(
    'data-rewards-state',
    'ready',
  );
  await page.getByTestId('map-rewards-button').click();

  await expect(page).toHaveURL(/.*#\/rewards/);
  await page.getByTestId('reward-open-btn-ready-1').click();
  await expect(page).toHaveURL(/.*#\/rewards\/open\/ready-1/);
  await page.getByTestId('chest-open-tap-target').click();
  await expect(page.getByTestId('chest-open-super-btn')).toBeVisible({ timeout: 10000 });
  await page.getByTestId('chest-open-super-btn').click();
});
