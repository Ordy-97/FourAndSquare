export function setupLocalStorage(ecoOverrides: Record<string, unknown> = {}) {
  localStorage.clear();
  const eco = {
    version: 1,
    data: {
      xp: 0,
      coins: 0,
      lives: 5,
      lastLifeLostTimestamp: null,
      completedLevels: {},
      winStreak: 0,
      arenaUnlockSeen: false,
      ...ecoOverrides,
    },
  };
  const tut = {
    version: 1,
    data: {
      completedStepIds: [],
      seenIntroKeys: [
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
      ],
      firstLaunchDone: true,
    },
  };
  localStorage.setItem('CapacitorStorage.fourandsquare_economy_v1', JSON.stringify(eco));
  localStorage.setItem('fourandsquare_economy_v1', JSON.stringify(eco));
  localStorage.setItem('CapacitorStorage.fas_tutorial_v1', JSON.stringify(tut));
  localStorage.setItem('fas_tutorial_v1', JSON.stringify(tut));
}

export interface SetupUnlockedOptions {
  readonly upToLevel: number;
  readonly stars?: number;
}

export function setupUnlockedLevels(options?: SetupUnlockedOptions | number) {
  try {
    localStorage.clear();
    const opts =
      typeof options === 'number'
        ? { upToLevel: options, stars: 3 }
        : (options ?? { upToLevel: 7, stars: 3 });
    const completed: Record<string, { stars: number; firstWinBonusAwarded: boolean }> = {};
    for (let i = 1; i < (opts.upToLevel ?? 7); i += 1) {
      completed[String(i)] = { stars: opts.stars ?? 3, firstWinBonusAwarded: true };
    }
    const eco = JSON.stringify({
      version: 1,
      data: {
        xp: 1000,
        coins: 1000,
        lives: 5,
        lastLifeLostTimestamp: null,
        completedLevels: completed,
        winStreak: 0,
        arenaUnlockSeen: true,
      },
    });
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
    const tut = JSON.stringify({
      version: 1,
      data: { completedStepIds: [], seenIntroKeys: tutKeys, firstLaunchDone: true },
    });
    localStorage.setItem('CapacitorStorage.fourandsquare_economy_v1', eco);
    localStorage.setItem('fourandsquare_economy_v1', eco);
    localStorage.setItem('CapacitorStorage.fas_tutorial_v1', tut);
    localStorage.setItem('fas_tutorial_v1', tut);
  } catch (err) {
    console.error('setupUnlockedLevels error', err);
  }
}
