import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { RawChapter, RawLevel } from './levelsReportSim.js';
import { parseLevelCfg, simulateBatch } from './levelsReportSim.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface LevelEval {
  readonly lvl: RawLevel;
  readonly expertRate: number;
  readonly casualRate: number;
  readonly noviceRate: number;
  readonly status: string;
}

function checkRate(rate: number, min: number, max: number) {
  const ok = rate >= min && rate <= max;
  return { ok, str: `${rate.toFixed(1)}% ${ok ? '✓' : '✗'}` };
}

function checkBand(rate: number, bandTuple?: [number, number]) {
  if (!bandTuple) return { ok: true, str: `${rate.toFixed(1)}%` };
  return checkRate(rate, bandTuple[0], bandTuple[1]);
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

function printDifficultyCurve(results: readonly LevelEval[]): void {
  console.log('\n--- Courbe de difficulté (Taux de victoire occasionnel) ---');
  for (const r of results) {
    const bars = Math.round(r.casualRate / 4);
    const visual = '='.repeat(bars).padEnd(25, ' ');
    const p = (r.lvl.pacing ?? 'rise').padEnd(5);
    console.log(
      `Lvl ${r.lvl.number.toString().padStart(2)} [${p}] : ${r.casualRate.toFixed(1).padStart(5)}% [${visual}] (Novice: ${r.noviceRate.toFixed(1)}%)`,
    );
  }
}

function checkPeakAnomaly(cur: LevelEval, prev?: LevelEval): void {
  if (cur.lvl.pacing !== 'peak') return;
  if (cur.lvl.number < 6) {
    console.warn(`[ANOMALIE PACING] Pic avant le niveau 6 : Lvl ${cur.lvl.number}`);
  }
  if (prev?.lvl.pacing === 'peak' && cur.lvl.number === prev.lvl.number + 1) {
    console.warn(
      `[ANOMALIE PACING] Deux pics consécutifs : Lvl ${prev.lvl.number} et Lvl ${cur.lvl.number}`,
    );
  }
}

function checkRestAnomaly(cur: LevelEval, prev?: LevelEval): void {
  if (cur.lvl.pacing !== 'rest' || !prev) return;
  if (cur.casualRate <= prev.casualRate) {
    console.warn(
      `[ANOMALIE PACING] Niveau rest (Lvl ${cur.lvl.number}) pas plus facile que le précédent (Lvl ${prev.lvl.number}) : ${cur.casualRate.toFixed(1)}% <= ${prev.casualRate.toFixed(1)}%`,
    );
  }
}

function checkPacingAnomalies(results: readonly LevelEval[]): void {
  for (let i = 0; i < results.length; i++) {
    const cur = results[i];
    if (!cur) continue;
    const prev = i > 0 ? results[i - 1] : undefined;
    checkPeakAnomaly(cur, prev);
    checkRestAnomaly(cur, prev);
  }
}

function processChapter(file: string, dataDir: string): void {
  const filePath = path.join(dataDir, file);
  if (!fs.existsSync(filePath)) return;
  const chapter = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as RawChapter;

  console.log(`\n=== CHAPITRE ${chapter.number} ===`);
  console.log(
    'Niveau   Pacing  Grille IA                Novice           Occasionnel      Expert           Statut',
  );
  console.log('-'.repeat(101));

  const results: LevelEval[] = [];
  for (const lvl of chapter.levels) {
    const res = evalLevel(lvl);
    if (res) results.push(res);
  }

  printDifficultyCurve(results);
  checkPacingAnomalies(results);
}

function runReport(): void {
  console.log('='.repeat(101));
  console.log("FOURANDSQUARE - RAPPORT DE CALIBRATION & PACING CONTRE L'IA");
  console.log('Références : Novice (beginner-easy) | Occasionnel (easy-moyen) | Expert (moyen)');
  console.log('='.repeat(101));

  const dataDir = path.resolve(__dirname, '../../../apps/mobile/src/modules/adventure/data');
  for (const file of ['chapter-1.json', 'chapter-2.json', 'chapter-3.json']) {
    processChapter(file, dataDir);
  }
  console.log('\n' + '='.repeat(101));
}

runReport();
