/* eslint-disable max-lines-per-function */
export interface SetupUnlockedOptions {
  readonly upToLevel?: number;
  readonly stars?: number;
}

export function setupLocalStorage(ecoOverrides: Record<string, unknown> = {}): void {
  try {
    (window as { __FAS_SKIP_STARTUP_SPLASH__?: boolean }).__FAS_SKIP_STARTUP_SPLASH__ = true;
    if (sessionStorage.getItem('__init_storage_done__')) return;
    sessionStorage.setItem('__init_storage_done__', '1');
    localStorage.clear();
    const allRuleVariants =
      'bonuses,ice,tide,neutral,shape_tilted,shape_size3,double_square,survive,golden_dot,sprint_timer,chrono_turn,race_target,max_squares,no_concede,obstacles,nested_big_squares,move_limit'.split(
        ',',
      );
    const allTutKeys =
      'level1,level2,level3,level4,level5,level6,level14,level15,adventure.tutorial.level6,adventure.tutorial.level14,adventure.tutorial.level15,level1-welcome,nested-square-intro'.split(
        ',',
      );
    const eco = {
      xp: 0,
      coins: 0,
      lives: 5,
      lastLifeLostTimestamp: null,
      completedLevels: {},
      winStreak: 0,
      arenaUnlockSeen: false,
      ...ecoOverrides,
    };
    const tut = {
      completedStepIds: [],
      seenIntroKeys: allTutKeys,
      seenRuleVariants: allRuleVariants,
      firstLaunchDone: true,
    };
    const tour = (ecoOverrides.tour as object) ?? {
      completedTourIds: [
        'level1-onboarding-v1',
        'level1-reminder-v1',
        'level1-aids-v1',
        'level1-hint-v1',
        'map-sanctuary-v1',
        'map-daily-v1',
        'map-league-v1',
        'map-carnet-v1',
        'map-shop-v1',
      ],
      skippedTourIds: [],
      completedStepIds: [
        'level1-onboarding-v1:step-1',
        'level1-onboarding-v1:step-2',
        'level1-onboarding-v1:step-3',
      ],
    };
    for (const [k, v] of Object.entries({
      fourandsquare_economy_v1: { version: 2, data: eco },
      fas_tutorial_v1: { version: 1, data: tut },
      'fourandsquare:tour:v1': { version: 1, data: tour },
      fas_push_prompt_v1: {
        dismissedPermanently: true,
        dismissCount: 2,
        lastPromptedAt: Date.now(),
        accepted: false,
        preferredHour: 17,
      },
    })) {
      const s = JSON.stringify(v);
      localStorage.setItem(k, s);
      localStorage.setItem(`CapacitorStorage.${k}`, s);
    }
    localStorage.setItem('sanctuaryCatchup_v1', '1');
    localStorage.setItem('CapacitorStorage.sanctuaryCatchup_v1', '1');
    localStorage.setItem('pwa_install_dismissed', '1');
  } catch (err) {
    console.error('setupLocalStorage error', err);
  }
}

export function setupUnlockedLevels(options?: SetupUnlockedOptions | number): void {
  try {
    (window as { __FAS_SKIP_STARTUP_SPLASH__?: boolean }).__FAS_SKIP_STARTUP_SPLASH__ = true;
    if (sessionStorage.getItem('__init_storage_done__')) return;
    sessionStorage.setItem('__init_storage_done__', '1');
    localStorage.clear();
    const opts = typeof options === 'number' ? { upToLevel: options } : (options ?? {});
    const max = opts.upToLevel ?? 7;
    const stars = opts.stars ?? 3;
    const completed: Record<string, { stars: number; firstWinBonusAwarded: boolean }> = {};
    for (let i = 1; i < max; i += 1) completed[String(i)] = { stars, firstWinBonusAwarded: true };
    const eco = {
      xp: 1000,
      coins: 1000,
      lives: 5,
      lastLifeLostTimestamp: null,
      completedLevels: completed,
      winStreak: 0,
      arenaUnlockSeen: true,
    };
    const allRuleVariants =
      'bonuses,ice,tide,neutral,shape_tilted,shape_size3,double_square,survive,golden_dot,sprint_timer,chrono_turn,race_target,max_squares,no_concede,obstacles,nested_big_squares,move_limit'.split(
        ',',
      );
    const allTutKeys =
      'level1,level2,level3,level4,level5,level6,level14,level15,adventure.tutorial.level6,adventure.tutorial.level14,adventure.tutorial.level15,level1-welcome,nested-square-intro'.split(
        ',',
      );
    const tut = {
      completedStepIds: [],
      seenIntroKeys: allTutKeys,
      seenRuleVariants: allRuleVariants,
      firstLaunchDone: true,
    };
    const completedTourIds = [
      'level1-onboarding-v1',
      'level1-reminder-v1',
      'level1-aids-v1',
      'level1-hint-v1',
    ];
    if (max >= 18) completedTourIds.push('shop-unlock-v1');
    const tour = {
      completedTourIds,
      skippedTourIds: [],
      completedStepIds: [
        'level1-onboarding-v1:step-1',
        'level1-onboarding-v1:step-2',
        'level1-onboarding-v1:step-3',
      ],
    };
    for (const [k, v] of Object.entries({
      fourandsquare_economy_v1: { version: 2, data: eco },
      fas_tutorial_v1: { version: 1, data: tut },
      'fourandsquare:tour:v1': { version: 1, data: tour },
      fas_push_prompt_v1: {
        dismissedPermanently: true,
        dismissCount: 2,
        lastPromptedAt: Date.now(),
        accepted: false,
        preferredHour: 17,
      },
    })) {
      const s = JSON.stringify(v);
      localStorage.setItem(k, s);
      localStorage.setItem(`CapacitorStorage.${k}`, s);
    }
    localStorage.setItem('sanctuaryCatchup_v1', '1');
    localStorage.setItem('CapacitorStorage.sanctuaryCatchup_v1', '1');
    localStorage.setItem('pwa_install_dismissed', '1');
  } catch (err) {
    console.error('setupUnlockedLevels error', err);
  }
}
