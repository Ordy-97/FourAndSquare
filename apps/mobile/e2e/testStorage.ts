export interface SetupUnlockedOptions {
  readonly upToLevel?: number;
  readonly stars?: number;
}

export function setupLocalStorage(ecoOverrides: Record<string, unknown> = {}): void {
  try {
    if (sessionStorage.getItem('__init_storage_done__')) return;
    sessionStorage.setItem('__init_storage_done__', '1');

    localStorage.clear();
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
    const tutKeys = [
      'level1',
      'level2',
      'level3',
      'level4',
      'level5',
      'level6',
      'level14',
      'level15',
      'adventure.tutorial.level6',
      'adventure.tutorial.level14',
      'adventure.tutorial.level15',
    ];
    const tut = { completedStepIds: [], seenIntroKeys: tutKeys, firstLaunchDone: true };
    const tour = (ecoOverrides.tour as object) ?? {
      completedTourIds: [
        'level1-onboarding-v1',
        'level1-reminder-v1',
        'level1-aids-v1',
        'level1-hint-v1',
      ],
      skippedTourIds: [],
      completedStepIds: [
        'level1-onboarding-v1:step-1',
        'level1-onboarding-v1:step-2',
        'level1-onboarding-v1:step-3',
      ],
    };
    const setBoth = (k: string, v: string) => {
      localStorage.setItem(k, v);
      localStorage.setItem(`CapacitorStorage.${k}`, v);
    };
    setBoth('fourandsquare_economy_v1', JSON.stringify({ version: 1, data: eco }));
    setBoth('fas_tutorial_v1', JSON.stringify({ version: 1, data: tut }));
    setBoth('fourandsquare:tour:v1', JSON.stringify({ version: 1, data: tour }));
  } catch (err) {
    console.error('setupLocalStorage error', err);
  }
}

export function setupUnlockedLevels(options?: SetupUnlockedOptions | number): void {
  try {
    if (sessionStorage.getItem('__init_storage_done__')) return;
    sessionStorage.setItem('__init_storage_done__', '1');

    localStorage.clear();
    const max = typeof options === 'number' ? options : (options?.upToLevel ?? 7);
    const stars = typeof options === 'number' ? 3 : (options?.stars ?? 3);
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
    const tutKeys = [
      'level1',
      'level2',
      'level3',
      'level4',
      'level5',
      'level6',
      'level14',
      'level15',
      'adventure.tutorial.level6',
      'adventure.tutorial.level14',
      'adventure.tutorial.level15',
    ];
    const tut = { completedStepIds: [], seenIntroKeys: tutKeys, firstLaunchDone: true };
    const tour = {
      completedTourIds: [
        'level1-onboarding-v1',
        'level1-reminder-v1',
        'level1-aids-v1',
        'level1-hint-v1',
      ],
      skippedTourIds: [],
      completedStepIds: [
        'level1-onboarding-v1:step-1',
        'level1-onboarding-v1:step-2',
        'level1-onboarding-v1:step-3',
      ],
    };
    const setBoth = (k: string, v: string) => {
      localStorage.setItem(k, v);
      localStorage.setItem(`CapacitorStorage.${k}`, v);
    };
    setBoth('fourandsquare_economy_v1', JSON.stringify({ version: 1, data: eco }));
    setBoth('fas_tutorial_v1', JSON.stringify({ version: 1, data: tut }));
    setBoth('fourandsquare:tour:v1', JSON.stringify({ version: 1, data: tour }));
  } catch (err) {
    console.error('setupUnlockedLevels error', err);
  }
}
