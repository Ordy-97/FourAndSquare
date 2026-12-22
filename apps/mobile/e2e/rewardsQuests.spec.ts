import { expect, test } from '@playwright/test';

function seedRewardsBase(options: {
  readonly quests?: Record<string, unknown>;
  readonly dailyGift?: Record<string, unknown>;
  readonly chests?: Record<string, unknown>;
  readonly coins?: number;
}) {
  (window as { __FAS_SKIP_STARTUP_SPLASH__?: boolean }).__FAS_SKIP_STARTUP_SPLASH__ = true;
  const now = new Date();
  const dayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  window.localStorage.setItem(
    'fas_dev_feature_flags',
    JSON.stringify({ rewards: true, cosmetics: true, discovery: false }),
  );
  window.localStorage.setItem('pwa_install_dismissed', '1');
  window.localStorage.setItem('CapacitorStorage.pwa_install_dismissed', '1');
  window.localStorage.setItem('sanctuaryCatchup_v1', '1');
  window.localStorage.setItem('CapacitorStorage.sanctuaryCatchup_v1', '1');
  const ecoRaw = JSON.stringify({
    version: 4,
    data: {
      xp: 120,
      coins: options.coins ?? 100,
      lives: 5,
      lastLifeLostTimestamp: null,
      completedLevels: { '1': { stars: 3 } },
      winStreak: 1,
      arenaUnlockSeen: false,
      bonusInventory: { hint: 1, undo: 0, hourglass: 0, lock: 0, replay: 0 },
      giftedLevelsCredited: [],
      claimedAttemptIds: [],
      claimedChests: [],
      shopUnlocked: true,
      adRewardsClaimed: {
        defeatLifeRefundIds: [],
        doubledVictoryIds: [],
        doubledChestChapters: [],
      },
    },
  });
  window.localStorage.setItem('fourandsquare_economy_v1', ecoRaw);
  window.localStorage.setItem('CapacitorStorage.fourandsquare_economy_v1', ecoRaw);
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
      dailyGift: options.dailyGift ?? {
        nextDayIndex: 2,
        lastClaimDayKey: dayKey,
        lastClaimedDayIndex: 1,
        lastClaimedDoubled: false,
      },
      chests: options.chests ?? {
        slots: [],
        reserve: null,
        earnedSourceIds: [],
        openedChestIds: [],
        announcedReadyChestIds: [],
        recentOpenedResults: [],
      },
      quests: options.quests ?? {
        dayKey,
        processedEventIds: [],
        dailyChestClaimed: false,
        items: [
          { id: 'winLevels', progress: 2, target: 2, coins: 20, claimed: false },
          { id: 'formSquares', progress: 6, target: 12, coins: 30, claimed: false },
          { id: 'threeStars', progress: 0, target: 1, coins: 40, claimed: false },
        ],
      },
    },
  });
  window.localStorage.setItem('fourandsquare:rewards:v1', rewardsRaw);
  window.localStorage.setItem('CapacitorStorage.fourandsquare:rewards:v1', rewardsRaw);
}

test('navigates from map quests widget, claims completed quest, and updates coins', async ({
  page,
}) => {
  await page.addInitScript(seedRewardsBase, { coins: 100 });
  await page.goto('/#/');
  await expect(page.getByTestId('map-quests-widget')).toBeVisible({ timeout: 10000 });
  await expect(page.getByTestId('map-quests-badge')).toHaveText('1');
  await page.getByTestId('map-quests-widget').click();

  await expect(page).toHaveURL(/.*#\/quests/);
  await page.getByTestId('quest-claim-winLevels').click();
  await expect(page.getByTestId('quest-card-winLevels')).toHaveAttribute(
    'data-quest-status',
    'claimed',
  );
  await expect(page.getByTestId('economy-coins-indicator')).toHaveText('120');
});
