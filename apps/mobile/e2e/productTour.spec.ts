import { expect, test } from '@playwright/test';

function setupFreshTourStorage() {
  try {
    if (sessionStorage.getItem('__fresh_tour_init__')) return;
    sessionStorage.setItem('__fresh_tour_init__', '1');
    localStorage.clear();
    const eco = {
      xp: 0,
      coins: 0,
      lives: 5,
      lastLifeLostTimestamp: null,
      completedLevels: {},
      winStreak: 0,
      arenaUnlockSeen: false,
    };
    const tut = { completedStepIds: [], seenIntroKeys: ['t1'], firstLaunchDone: true };
    const tour = {
      completedTourIds: ['level1-reminder-v1'],
      skippedTourIds: [],
      completedStepIds: [],
    };
    for (const [k, v] of Object.entries({
      fourandsquare_economy_v1: { version: 2, data: eco },
      fas_tutorial_v1: { version: 1, data: tut },
      'fourandsquare:tour:v1': { version: 1, data: tour },
    })) {
      const json = JSON.stringify(v);
      localStorage.setItem(k, json);
      localStorage.setItem(`CapacitorStorage.${k}`, json);
    }
  } catch (err) {
    console.error('setupFreshTourStorage error', err);
  }
}

test.describe('Product Tour walkthrough', () => {
  test('level1 Driver.js tours do not auto-trigger and Settings reset remains functional', async ({
    page,
  }) => {
    await page.addInitScript(setupFreshTourStorage);
    await page.goto('/#/adventure/play/level-1');
    await page.waitForSelector('canvas[data-testid="board-canvas"]');

    // Wait past old 450ms + 1500ms trigger windows: Driver.js popover must NOT auto-appear
    await page.waitForTimeout(1900);
    await expect(page.locator('.driver-popover')).toHaveCount(0);

    // Navigate to Settings and verify walkthrough reset remains intact
    await page.goto('/#/settings');
    const resetBtn = page.getByTestId('settings-reset-tour-button');
    await expect(resetBtn).toBeVisible();
    await resetBtn.click();
    await expect(page.getByTestId('settings-reset-success-alert')).toBeVisible();

    const updatedTourRaw = await page.evaluate(
      () =>
        localStorage.getItem('CapacitorStorage.fourandsquare:tour:v1') ??
        localStorage.getItem('fourandsquare:tour:v1'),
    );
    expect(updatedTourRaw).toBeTruthy();
    expect(updatedTourRaw).not.toContain('level1-reminder-v1');
  });

  test('auto-launches map widget tour on idle map when Sanctuary shortcut is unlocked', async ({
    page,
  }) => {
    await page.addInitScript(setupFreshTourStorage);
    await page.addInitScript(() => {
      window.localStorage.setItem('fas_dev_feature_flags', JSON.stringify({ sanctuaries: true }));
      const ecoRaw = JSON.stringify({
        version: 2,
        data: {
          xp: 10,
          coins: 50,
          lives: 5,
          lastLifeLostTimestamp: null,
          completedLevels: { '1': { stars: 3 } },
          winStreak: 1,
        },
      });
      window.localStorage.setItem('fourandsquare_economy_v1', ecoRaw);
      window.localStorage.setItem('CapacitorStorage.fourandsquare_economy_v1', ecoRaw);
    });
    await page.goto('/#/');
    await expect(page.getByTestId('map-sanctuary-button')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('.driver-popover-title')).toContainText(
      'Accès rapide au Sanctuaire',
      {
        timeout: 5000,
      },
    );
  });
});
