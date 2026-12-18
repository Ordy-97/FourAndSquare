import { expect, test } from '@playwright/test';

function seedLevel31PlayerBeforeUpdate() {
  (window as { __FAS_SKIP_STARTUP_SPLASH__?: boolean }).__FAS_SKIP_STARTUP_SPLASH__ = true;
  if (sessionStorage.getItem('__catchup_e2e_seeded__')) return;
  sessionStorage.setItem('__catchup_e2e_seeded__', '1');
  localStorage.clear();

  const completed: Record<
    string,
    { stars: number; slots: { win: boolean; motif: boolean; challenge: boolean } }
  > = {};
  for (let i = 1; i <= 30; i += 1) {
    completed[String(i)] = { stars: 3, slots: { win: true, motif: true, challenge: true } };
  }
  const eco = {
    xp: 3000,
    coins: 1500,
    lives: 5,
    lastLifeLostTimestamp: null,
    completedLevels: completed,
    winStreak: 3,
    arenaUnlockSeen: true,
  };
  const tut = {
    completedStepIds: [],
    seenIntroKeys: ['level1', 'level1-welcome'],
    seenRuleVariants: [
      'bonuses',
      'ice',
      'tide',
      'neutral',
      'shape_tilted',
      'shape_size3',
      'double_square',
      'survive',
      'golden_dot',
      'sprint_timer',
      'chrono_turn',
      'race_target',
      'max_squares',
      'no_concede',
      'obstacles',
      'nested_big_squares',
      'move_limit',
    ],
    firstLaunchDone: true,
  };
  const tour = {
    completedTourIds: [
      'level1-onboarding-v1',
      'level1-reminder-v1',
      'level1-aids-v1',
      'level1-hint-v1',
      'map-daily-v1',
      'map-league-v1',
      'map-carnet-v1',
      'map-shop-v1',
    ],
    skippedTourIds: [],
    completedStepIds: [],
  };

  const entries: Record<string, unknown> = {
    fourandsquare_economy_v1: { version: 3, data: eco },
    fas_tutorial_v1: { version: 1, data: tut },
    'fourandsquare:tour:v1': { version: 1, data: tour },
    fas_push_prompt_v1: {
      dismissedPermanently: true,
      dismissCount: 2,
      lastPromptedAt: Date.now(),
      accepted: false,
      preferredHour: 17,
    },
  };

  for (const [k, v] of Object.entries(entries)) {
    const raw = JSON.stringify(v);
    localStorage.setItem(k, raw);
    localStorage.setItem(`CapacitorStorage.${k}`, raw);
  }
  localStorage.setItem('pwa_install_dismissed', '1');
  localStorage.setItem(
    'fas_dev_feature_flags',
    JSON.stringify({ motifs: true, sanctuaries: true, discovery: true, cosmetics: true }),
  );
}

test.describe('Sanctuary Catchup Migration E2E (Level 31, 3★ everywhere)', () => {
  test('migrates existing player once, silently updates Ch 1-3, runs one skippable build on Ch 4, unlocks cosmetics, and stays idempotent on reload', async ({
    page,
  }) => {
    await page.addInitScript(seedLevel31PlayerBeforeUpdate);

    await page.goto('/#/');
    await expect(page.getByTestId('adventure-map')).toBeVisible({ timeout: 8000 });

    // Single build sequence on active chapter (Chapter 4), skippable via "Passer"
    const skipBtn = page.getByTestId('build-skip-button');
    await expect(skipBtn).toBeVisible({ timeout: 8000 });
    await skipBtn.click();
    await expect(page.getByTestId('build-skip-toast')).toBeVisible({ timeout: 3000 });

    // Verify all 4 unlocked chapters' sanctuaries: Ch 1-3 complete (4/4), Ch 4 at tier 3 with 3 surplus stones
    await expect(page.getByTestId('chapter-sanctuary-1')).toHaveAttribute('data-built-tiers', '4');
    await expect(page.getByTestId('chapter-sanctuary-2')).toHaveAttribute('data-built-tiers', '4');
    await expect(page.getByTestId('chapter-sanctuary-3')).toHaveAttribute('data-built-tiers', '4');
    await expect(page.getByTestId('chapter-sanctuary-4')).toHaveAttribute('data-built-tiers', '3');

    // Verify versioned migration guard key was persisted
    const catchupFlag = await page.evaluate(
      () =>
        localStorage.getItem('CapacitorStorage.sanctuaryCatchup_v1') ??
        localStorage.getItem('sanctuaryCatchup_v1'),
    );
    expect(catchupFlag).toBe('1');

    // Reloading map does NOT re-trigger catchup or double-credit Ch 4
    await page.reload();
    await expect(page.getByTestId('adventure-map')).toBeVisible({ timeout: 8000 });
    await page.waitForTimeout(600);
    await expect(page.getByTestId('build-skip-button')).not.toBeVisible();
    await expect(page.getByTestId('chapter-sanctuary-4')).toHaveAttribute('data-built-tiers', '3');

    // Verify cosmetics from Ch 1-4 tiers were unlocked in Profile
    await page.goto('/#/profile');
    await expect(page.getByTestId('profile-screen')).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('cosmetic-card-frame_ch1_ink')).toHaveAttribute(
      'data-owned',
      'true',
    );
    await expect(page.getByTestId('cosmetic-card-frame_ch4_amber')).toHaveAttribute(
      'data-owned',
      'true',
    );
    await expect(page.getByTestId('cosmetic-card-frame_ch5_crystal')).toHaveAttribute(
      'data-owned',
      'false',
    );
  });
});
