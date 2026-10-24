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
    data: { completedStepIds: [], seenIntroKeys: [], firstLaunchDone: true },
  };
  localStorage.setItem('CapacitorStorage.fourandsquare_economy_v1', JSON.stringify(eco));
  localStorage.setItem('fourandsquare_economy_v1', JSON.stringify(eco));
  localStorage.setItem('CapacitorStorage.fas_tutorial_v1', JSON.stringify(tut));
  localStorage.setItem('fas_tutorial_v1', JSON.stringify(tut));
}
