import type { RawLevel } from './levelsReportSim.js';

export interface LevelEval {
  readonly lvl: RawLevel;
  readonly expertRate: number;
  readonly casualRate: number;
  readonly noviceRate: number;
  readonly status: string;
}

const BOSS_NUMBERS = [6, 12, 22] as const;
const FIRST_AI_NUMBERS = [2, 7, 13] as const;

function checkBossHardest(chapterNum: number, evals: readonly LevelEval[]): void {
  const bossNum = BOSS_NUMBERS[chapterNum - 1];
  const boss = evals.find((e) => e.lvl.number === bossNum);
  if (!boss) return;

  for (const e of evals) {
    if (e.lvl.number !== bossNum && e.casualRate < boss.casualRate) {
      console.warn(
        `[VIOLATION ZUMA (a)] Le boss Lvl ${bossNum} (${boss.casualRate.toFixed(1)}%) n'est pas le plus difficile du chapitre ${chapterNum} : Lvl ${e.lvl.number} est à ${e.casualRate.toFixed(1)}%`,
      );
    }
  }
}

function checkTransition(n: number, evals: readonly LevelEval[]): void {
  const bossPrevNum = BOSS_NUMBERS[n - 1];
  const firstPrevNum = FIRST_AI_NUMBERS[n - 1];
  const firstNextNum = FIRST_AI_NUMBERS[n];

  const bossPrev = evals.find((e) => e.lvl.number === bossPrevNum);
  const firstPrev = evals.find((e) => e.lvl.number === firstPrevNum);
  const firstNext = evals.find((e) => e.lvl.number === firstNextNum);
  if (!bossPrev || !firstPrev || !firstNext) return;

  if (firstNext.casualRate <= bossPrev.casualRate) {
    console.warn(
      `[VIOLATION ZUMA (b)] Lvl ${firstNextNum} (${firstNext.casualRate.toFixed(1)}%) pas plus facile que boss Lvl ${bossPrevNum} (${bossPrev.casualRate.toFixed(1)}%)`,
    );
  }
  if (firstNext.casualRate >= firstPrev.casualRate) {
    console.warn(
      `[VIOLATION ZUMA (b)] Lvl ${firstNextNum} (${firstNext.casualRate.toFixed(1)}%) pas plus difficile que premier Lvl ${firstPrevNum} (${firstPrev.casualRate.toFixed(1)}%)`,
    );
  }
}

function checkRestLevels(allEvals: readonly (LevelEval | null)[]): void {
  for (let i = 0; i < allEvals.length; i++) {
    const cur = allEvals[i];
    if (!cur || cur.lvl.pacing !== 'rest') continue;

    let prev: LevelEval | null = null;
    for (let j = i - 1; j >= 0; j--) {
      if (allEvals[j]) {
        prev = allEvals[j];
        break;
      }
    }
    if (!prev) continue;

    if (cur.casualRate <= prev.casualRate) {
      console.warn(
        `[VIOLATION ZUMA (c)] Niveau rest (Lvl ${cur.lvl.number}) pas plus facile que le précédent (Lvl ${prev.lvl.number}) : ${cur.casualRate.toFixed(1)}% <= ${prev.casualRate.toFixed(1)}%`,
      );
    }
  }
}

function checkPeakAnomalies(evals: readonly LevelEval[]): void {
  for (let i = 0; i < evals.length; i++) {
    const cur = evals[i];
    if (!cur || cur.lvl.pacing !== 'peak') continue;
    if (cur.lvl.number < 6) {
      console.warn(`[ANOMALIE PACING] Pic avant le niveau 6 : Lvl ${cur.lvl.number}`);
    }
    const prev = i > 0 ? evals[i - 1] : undefined;
    if (prev?.lvl.pacing === 'peak' && cur.lvl.number === prev.lvl.number + 1) {
      console.warn(
        `[ANOMALIE PACING] Deux pics consécutifs : Lvl ${prev.lvl.number} et Lvl ${cur.lvl.number}`,
      );
    }
  }
}

export function checkZumaCycle(
  chapterEvals: readonly (readonly LevelEval[])[],
  allEvaluations: readonly (LevelEval | null)[],
): void {
  console.log('\n--- Vérification du cycle de difficulté type Zuma ---');
  for (let ch = 1; ch <= chapterEvals.length; ch++) {
    const ev = chapterEvals[ch - 1] ?? [];
    checkBossHardest(ch, ev);
  }
  for (let ch = 1; ch < chapterEvals.length; ch++) {
    const all = chapterEvals.flat();
    checkTransition(ch, all);
  }
  checkRestLevels(allEvaluations);
  checkPeakAnomalies(chapterEvals.flat());
  console.log('Vérification Zuma terminée.');
}
