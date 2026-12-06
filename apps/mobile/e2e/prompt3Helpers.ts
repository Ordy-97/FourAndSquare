export function initCleanLvl1Storage(): void {
  if (sessionStorage.getItem('__p3_init_1__')) return;
  sessionStorage.setItem('__p3_init_1__', '1');
  localStorage.clear();
  const tour = {
    completedTourIds: [
      'level1-onboarding-v1',
      'level1-reminder-v1',
      'level1-aids-v1',
      'level1-hint-v1',
    ],
    skippedTourIds: [],
    completedStepIds: [],
  };
  const raw = JSON.stringify({ version: 1, data: tour });
  localStorage.setItem('fourandsquare:tour:v1', raw);
  localStorage.setItem('CapacitorStorage.fourandsquare:tour:v1', raw);
}

export function clearSeenRuleVariants(): void {
  if (sessionStorage.getItem('__p3_clear_rules__')) return;
  sessionStorage.setItem('__p3_clear_rules__', '1');
  for (const k of ['fas_tutorial_v1', 'CapacitorStorage.fas_tutorial_v1']) {
    const raw = localStorage.getItem(k);
    if (!raw) continue;
    const parsed = JSON.parse(raw);
    parsed.data.seenRuleVariants = [];
    localStorage.setItem(k, JSON.stringify(parsed));
  }
}
