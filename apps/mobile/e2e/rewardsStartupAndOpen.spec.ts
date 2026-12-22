import { expect, test } from '@playwright/test';

test('runs startup sequence: daily gift then chest ready modal then opens chest', async ({
  page,
}) => {
  await page.addInitScript(() => {
    (window as { __FAS_SKIP_STARTUP_SPLASH__?: boolean }).__FAS_SKIP_STARTUP_SPLASH__ = true;
    const now = Date.now();
    window.localStorage.setItem(
      'fas_dev_feature_flags',
      JSON.stringify({ rewards: true, cosmetics: true, discovery: false }),
    );
    window.localStorage.setItem('pwa_install_dismissed', '1');
    window.localStorage.setItem('CapacitorStorage.pwa_install_dismissed', '1');
    window.localStorage.setItem('sanctuaryCatchup_v1', '1');
    window.localStorage.setItem('CapacitorStorage.sanctuaryCatchup_v1', '1');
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
    const ecoRaw = JSON.stringify({
      version: 4,
      data: {
        xp: 100,
        coins: 0,
        lives: 5,
        lastLifeLostTimestamp: null,
        completedLevels: { '1': { stars: 3 } },
        winStreak: 1,
        arenaUnlockSeen: false,
        bonusInventory: { hint: 0, undo: 0, hourglass: 0, lock: 0, replay: 0 },
        giftedLevelsCredited: [],
        claimedAttemptIds: [],
        claimedChests: [],
        shopUnlocked: false,
        adRewardsClaimed: {
          defeatLifeRefundIds: [],
          doubledVictoryIds: [],
          doubledChestChapters: [],
        },
      },
    });
    window.localStorage.setItem('fourandsquare_economy_v1', ecoRaw);
    window.localStorage.setItem('CapacitorStorage.fourandsquare_economy_v1', ecoRaw);
    const rewardsRaw = JSON.stringify({
      version: 1,
      data: {
        lastSeenDayKey: null,
        dailyGift: {
          nextDayIndex: 1,
          lastClaimDayKey: null,
          lastClaimedDayIndex: null,
          lastClaimedDoubled: false,
        },
        chests: {
          slots: [
            {
              id: 'startup-1',
              kind: 'bois',
              source: 'adventure',
              sourceId: 's-1',
              earnedAt: now - 1_200_000,
              startedAt: now - 1_200_000,
              durationMs: 900_000,
              readyAt: now - 300_000,
            },
          ],
          reserve: null,
          earnedSourceIds: ['s-1'],
          openedChestIds: [],
          announcedReadyChestIds: [],
          recentOpenedResults: [],
        },
        quests: { dayKey: null, items: [], processedEventIds: [], dailyChestClaimed: false },
      },
    });
    window.localStorage.setItem('fourandsquare:rewards:v1', rewardsRaw);
    window.localStorage.setItem('CapacitorStorage.fourandsquare:rewards:v1', rewardsRaw);
  });

  await page.goto('/#/');
  await expect(page.getByTestId('daily-gift-modal')).toBeVisible({ timeout: 10000 });
  await page.getByTestId('daily-gift-claim-btn').click();
  await expect(page.getByRole('button', { name: 'Continuer' })).toBeVisible();
  await page.getByRole('button', { name: 'Continuer' }).click();

  await expect(page.getByTestId('chest-ready-modal')).toBeVisible();
  await page.getByTestId('chest-ready-open-btn').click();
  await expect(page).toHaveURL(/.*#\/rewards\/open\/startup-1/);
});
