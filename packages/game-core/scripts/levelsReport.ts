import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { RawChapter, RawLevel } from './levelsReportSim.js';
import { parseLevelCfg, simulateBatch } from './levelsReportSim.js';
import type { LevelEval } from './levelsReportZuma.js';
import { checkZumaCycle } from './levelsReportZuma.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function checkBand(rate: number, bandTuple?: [number, number]) {
  if (!bandTuple) return { ok: true, str: `${rate.toFixed(1)}%` };
  const ok = rate >= bandTuple[0] && rate <= bandTuple[1];
  return { ok, str: `${rate.toFixed(1)}% ${ok ? '✓' : '✗'}` };
}

function printLevelRow(
  lvl: RawLevel,
  cfg: ReturnType<typeof parseLevelCfg>,
  rates: { nov: string; cas: string; exp: string },
  status: string,
): void {
  const p = (lvl.pacing ?? 'rise').padEnd(5);
  const lStr = `Lvl ${lvl.number}`.padEnd(8);
  const gStr = `${cfg.nbRow}x${cfg.nbCol}`.padEnd(6);
  const aiStr = `Lvl ${cfg.iaLevel} (${cfg.aiStyle || 'balanced'})`.padEnd(18);
  console.log(
    `${lStr} [${p}]  ${gStr} ${aiStr} ${rates.nov.padEnd(16)} ${rates.cas.padEnd(16)} ${rates.exp.padEnd(16)} ${status}`,
  );
}

function evalLevel(lvl: RawLevel): LevelEval | null {
  if (lvl.config.only === true || lvl.pacing === 'puzzle') return null;
  const cfg = parseLevelCfg(lvl.config);
  const offset = lvl.number === 18 ? 0 : 777;
  const s = lvl.number * 10000 + offset;
  const noviceRate = simulateBatch(cfg, 'beginner-easy', 500, s + 101);
  const casualRate = simulateBatch(cfg, 'easy-moyen', 500, s + 202);
  const expertRate = simulateBatch(cfg, 'moyen', 500, s + 303);

  const b = lvl.calibrationBand ?? {};
  const nov = checkBand(noviceRate, b.novice);
  const cas = checkBand(casualRate, b.casual);
  const exp = checkBand(expertRate, b.expert);
  const status = nov.ok && cas.ok && exp.ok ? 'OK' : '[HORS BANDE]';

  printLevelRow(lvl, cfg, { nov: nov.str, cas: cas.str, exp: exp.str }, status);
  return { lvl, expertRate, casualRate, noviceRate, status };
}

function printUnified22Curve(
  allLevels: readonly RawLevel[],
  evalMap: Map<number, LevelEval>,
): void {
  console.log(
    '\n--- Courbe de difficulté complète des 22 niveaux (Taux de victoire occasionnel) ---',
  );
  for (const lvl of allLevels) {
    const ev = evalMap.get(lvl.number);
    const p = (lvl.pacing ?? 'rise').padEnd(6);
    const num = lvl.number.toString().padStart(2);

    if (ev) {
      const bars = Math.round(ev.casualRate / 4);
      const visual = '='.repeat(bars).padEnd(25, ' ');
      console.log(
        `Lvl ${num} [${p}] : ${ev.casualRate.toFixed(1).padStart(5)}% [${visual}] (Novice: ${ev.noviceRate.toFixed(1).padStart(5)}%)`,
      );
    } else {
      const label = lvl.pacing === 'puzzle' ? 'Puzzle' : 'Solo / Tuto';
      console.log(`Lvl ${num} [${p}] :   ---  [${label.padEnd(25, ' ')}] (Novice:   ---)`);
    }
  }
}

function runReport(): void {
  console.log('='.repeat(101));
  console.log("FOURANDSQUARE - RAPPORT DE CALIBRATION & PACING CONTRE L'IA");
  console.log('Références : Novice (beginner-easy) | Occasionnel (easy-moyen) | Expert (moyen)');
  console.log('='.repeat(101));

  const dataDir = path.resolve(__dirname, '../../../apps/mobile/src/modules/adventure/data');
  const allLevels: RawLevel[] = [];
  const allEvaluations: (LevelEval | null)[] = [];
  const chapterEvals: LevelEval[][] = [];
  const evalMap = new Map<number, LevelEval>();

  for (const file of ['chapter-1.json', 'chapter-2.json', 'chapter-3.json']) {
    const filePath = path.join(dataDir, file);
    if (!fs.existsSync(filePath)) continue;
    const chapter = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as RawChapter;

    console.log(`\n=== CHAPITRE ${chapter.number} ===`);
    console.log(
      'Niveau   Pacing  Grille IA                Novice           Occasionnel      Expert           Statut',
    );
    console.log('-'.repeat(101));

    const currentChapterEvals: LevelEval[] = [];
    for (const lvl of chapter.levels) {
      allLevels.push(lvl);
      const res = evalLevel(lvl);
      allEvaluations.push(res);
      if (res) {
        currentChapterEvals.push(res);
        evalMap.set(lvl.number, res);
      }
    }
    chapterEvals.push(currentChapterEvals);
  }

  printUnified22Curve(allLevels, evalMap);
  checkZumaCycle(chapterEvals, allEvaluations);
  console.log('\n' + '='.repeat(101));
}

runReport();
