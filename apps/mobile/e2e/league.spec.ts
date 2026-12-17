import { expect, test } from '@playwright/test';

const MOCK_DASHBOARD = {
  division: 'segment',
  unlockedDivisions: ['point', 'segment'],
  hasPlayedWeek: true,
  lastJoinedWeekKey: '2026-W51',
  claimedRewardWeekKeys: [],
  queue: [],
  cachedDashboard: {
    division: 'segment',
    unlockedDivisions: ['point', 'segment'],
    hasPlayedWeek: true,
    serverNow: '2026-12-16T12:00:00Z',
    week: {
      weekKey: '2026-W51',
      startsAt: '2026-12-13T23:00:00Z',
      endsAt: '2026-12-20T23:00:00Z',
    },
    group: {
      id: 'grp-1',
      groupNumber: 1,
      division: 'segment',
      memberCount: 10,
      members: Array.from({ length: 10 }, (_, idx) => ({
        playerId: `p-${idx + 1}`,
        pseudo: `Joueur ${idx + 1}`,
        avatarSeed: `seed-${idx + 1}`,
        equippedCosmetics: idx === 0 ? { frame: 'frame_league_segment' } : {},
        points: 120 - idx * 10,
        rank: idx + 1,
      })),
    },
    friendsLeaderboard: [],
    pendingResult: null,
  },
};

test.describe('Lot 7 — League', () => {
  test('renders league access card on Online tab and displays colorblind zones in LeagueScreen', async ({
    page,
  }) => {
    await page.addInitScript((leagueData) => {
      window.localStorage.setItem(
        'fas_dev_feature_flags',
        JSON.stringify({ account: true, league: true }),
      );
      window.localStorage.setItem(
        'CapacitorStorage.fourandsquare:league:v1',
        JSON.stringify({ version: 1, data: leagueData }),
      );
      window.localStorage.setItem(
        'fourandsquare:league:v1',
        JSON.stringify({ version: 1, data: leagueData }),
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
    }, MOCK_DASHBOARD);

    await page.goto('/#/');
    await expect(page.getByTestId('league-access-card')).toBeVisible({ timeout: 15000 });
    await page.getByTestId('league-open-btn').click();
    await expect(page.getByTestId('league-screen')).toBeVisible();

    await page.goto('/#/online');
    await expect(page.getByTestId('league-access-card')).toBeVisible({ timeout: 15000 });
    await page.getByTestId('league-open-btn').click();
    await expect(page.getByTestId('league-screen')).toBeVisible();
    await expect(page.getByTestId('league-division-badge-segment')).toBeVisible();
    await expect(page.getByTestId('league-row-1')).toHaveAttribute('data-zone', 'promotion');
    await expect(page.getByTestId('league-row-9')).toHaveAttribute('data-zone', 'relegation');
    await expect(page.getByTestId('league-zone-arrow-up').first()).toBeVisible();
    await expect(page.getByTestId('league-zone-arrow-down').first()).toBeVisible();
  });

  test('shows Monday week result dialog with division & rewards and closes on continue', async ({
    page,
  }) => {
    const withPending = {
      ...MOCK_DASHBOARD,
      cachedDashboard: {
        ...MOCK_DASHBOARD.cachedDashboard,
        pendingResult: {
          memberId: 'mem-1',
          weekKey: '2026-W50',
          division: 'point',
          nextDivision: 'segment',
          finalRank: 2,
          outcome: 'promoted',
          rewardCoins: 100,
          rewardCosmeticIds: ['frame_league_segment'],
        },
      },
    };
    await page.addInitScript((leagueData) => {
      window.localStorage.setItem(
        'fas_dev_feature_flags',
        JSON.stringify({ account: true, league: true }),
      );
      window.localStorage.setItem(
        'CapacitorStorage.fourandsquare:league:v1',
        JSON.stringify({ version: 1, data: leagueData }),
      );
    }, withPending);

    await page.goto('/#/');
    const dialog = page.getByTestId('league-week-result-dialog');
    await expect(dialog).toBeVisible({ timeout: 15000 });
    await expect(dialog.getByTestId('league-division-badge-segment')).toBeVisible();
    await dialog.getByTestId('league-result-continue').click();
    await expect(dialog).not.toBeVisible();
  });
});
