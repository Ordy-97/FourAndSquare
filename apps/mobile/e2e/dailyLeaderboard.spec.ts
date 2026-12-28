import { expect, test } from '@playwright/test';

test('shows clean spacing on Map, unlinked fallback, and Daily Challenge global leaderboard tab', async ({
  page,
}) => {
  await page.route('**/rest/v1/rpc/daily_get_leaderboard*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        date: '2026-12-18',
        totalCount: 2,
        entries: [
          {
            rank: 1,
            pseudo: 'ElenaOnline',
            avatarSeed: 'elena',
            attempts: 1,
            totalTimeMs: 19000,
            moves: 4,
            stars: 3,
            isMe: false,
          },
          {
            rank: 2,
            pseudo: null,
            avatarSeed: null,
            attempts: 2,
            totalTimeMs: 36000,
            moves: 5,
            stars: 2,
            isMe: true,
          },
        ],
        me: {
          rank: 2,
          pseudo: null,
          avatarSeed: null,
          attempts: 2,
          totalTimeMs: 36000,
          moves: 5,
          stars: 2,
          isMe: true,
        },
        signedIn: false,
        hasPseudo: false,
      }),
    });
  });

  await page.addInitScript(() => {
    window.localStorage.setItem(
      'fas_dev_feature_flags',
      JSON.stringify({ account: true, league: true, dailyPlus: true, rewards: false, ads: false }),
    );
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
  const dailyCard = page.getByTestId('daily-challenge-map-card');
  const leagueCard = page.getByTestId('league-access-card');
  await expect(dailyCard).toBeVisible({ timeout: 15000 });
  await expect(leagueCard).toBeVisible({ timeout: 15000 });

  const dailyBox = await dailyCard.boundingBox();
  const leagueBox = await leagueCard.boundingBox();
  expect(dailyBox).not.toBeNull();
  expect(leagueBox).not.toBeNull();
  expect(
    (leagueBox?.y ?? 0) - ((dailyBox?.y ?? 0) + (dailyBox?.height ?? 0)),
  ).toBeGreaterThanOrEqual(16);

  await page.getByTestId('league-open-btn').click();
  await expect(page.getByTestId('league-unlinked-state')).toBeVisible();
  await page.getByTestId('league-goto-daily-btn').click();

  await expect(page.getByTestId('daily-leaderboard-list')).toBeVisible();
  await expect(page.getByTestId('daily-leaderboard-me-banner')).toContainText('#2 / 2');
  await expect(page.getByTestId('daily-lb-row-1')).toContainText('ElenaOnline');
  await expect(page.getByTestId('daily-lb-row-1')).toContainText('19 s');
});
