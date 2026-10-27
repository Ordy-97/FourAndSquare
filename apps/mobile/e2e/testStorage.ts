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
    const upTo = opts.upToLevel ?? 7;
    const starCount = opts.stars ?? 3;
    const completed: Record<string, { stars: number; firstWinBonusAwarded: boolean }> = {};
    for (let i = 1; i < upTo; i += 1)
      completed[String(i)] = { stars: starCount, firstWinBonusAwarded: true };
    const eco = {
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
    const ecoStr = JSON.stringify(eco);
    const tutStr = JSON.stringify(tut);
    localStorage.setItem('CapacitorStorage.fourandsquare_economy_v1', ecoStr);
    localStorage.setItem('fourandsquare_economy_v1', ecoStr);
    localStorage.setItem('CapacitorStorage.fas_tutorial_v1', tutStr);
    localStorage.setItem('fas_tutorial_v1', tutStr);
  } catch (err) {
    console.error('setupUnlockedLevels error', err);
  }
}
