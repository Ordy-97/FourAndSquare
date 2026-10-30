export interface SetupUnlockedOptions {
  readonly upToLevel?: number;
  readonly stars?: number;
}

export function setupLocalStorage(ecoOverrides: Record<string, unknown> = {}): void {
  try {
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
    const e = JSON.stringify({ version: 1, data: eco });
    const t = JSON.stringify({ version: 1, data: tut });
    localStorage.setItem('fourandsquare_economy_v1', e);
    localStorage.setItem('CapacitorStorage.fourandsquare_economy_v1', e);
    localStorage.setItem('fas_tutorial_v1', t);
    localStorage.setItem('CapacitorStorage.fas_tutorial_v1', t);
  } catch (err) {
    console.error('setupLocalStorage error', err);
  }
}

export function setupUnlockedLevels(options?: SetupUnlockedOptions | number): void {
  try {
    localStorage.clear();
    const isNum = typeof options === 'number';
    const max = isNum ? options : (options?.upToLevel ?? 7);
    const stars = isNum ? 3 : (options?.stars ?? 3);
    const completed: Record<string, { stars: number; firstWinBonusAwarded: boolean }> = {};
    for (let i = 1; i < max; i += 1) {
      completed[String(i)] = { stars, firstWinBonusAwarded: true };
    }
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
    const e = JSON.stringify({ version: 1, data: eco });
    const t = JSON.stringify({ version: 1, data: tut });
    localStorage.setItem('fourandsquare_economy_v1', e);
    localStorage.setItem('CapacitorStorage.fourandsquare_economy_v1', e);
    localStorage.setItem('fas_tutorial_v1', t);
    localStorage.setItem('CapacitorStorage.fas_tutorial_v1', t);
  } catch (err) {
    console.error('setupUnlockedLevels error', err);
  }
}
