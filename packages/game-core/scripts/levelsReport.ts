import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateLevel } from '../src/index.js';
import type { RawChapter, RawLevel } from './levelsReportSim.js';
import { parseLevelCfg, simulateBatch } from './levelsReportSim.js';
import type { LevelEval } from './levelsReportZuma.js';
import { checkZumaCycle } from './levelsReportZuma.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CHAPTER_FILES = Array.from({ length: 8 }, (_, i) => `chapter-${i + 1}.json`);

function checkBand(rate: number, bandTuple?: [number, number]) {
  if (!bandTuple) return { ok: true, str: `${rate.toFixed(1)}%` };
  const ok = rate >= bandTuple[0] && rate <= bandTuple[1];
  return { ok, str: `${rate.toFixed(1)}% ${ok ? '✓' : '✗'}` };
}

function printRow(ch: number, lvl: RawLevel, ev?: LevelEval | null, valOk = true): void {
  const cfg = parseLevelCfg(lvl.config);
  const cStr = `Ch${ch}`.padEnd(5);
  const lStr = `Lvl ${lvl.number}`.padEnd(8);
  const pStr = `[${lvl.pacing ?? 'rise'}]`.padEnd(9);
  const gStr = `${cfg.nbRow}x${cfg.nbCol}`.padEnd(6);
  const aiStr = `Lvl ${cfg.iaLevel} (${cfg.aiStyle || 'balanced'})`.padEnd(18);
  const vTag = valOk ? '' : ' [VAL-ERR]';
  if (!ev) {
    console.log(
      `${cStr} ${lStr} ${pStr} ${gStr} ${aiStr} ---             ---    ---    (Solo/Puzzle)${vTag}`,
    );
    return;
  }
  const casStr = `${ev.casualRate.toFixed(1)}%`.padEnd(15);
  const movStr = ev.avgMoves.toFixed(1).padEnd(6);
  const starStr = ev.avgStars.toFixed(2).padEnd(6);
  console.log(
    `${cStr} ${lStr} ${pStr} ${gStr} ${aiStr} ${casStr} ${movStr} ${starStr} ${ev.status}${vTag}`,
  );
}

function evalLevel(lvl: RawLevel): LevelEval | null {
  if (lvl.config.only === true || lvl.pacing === 'puzzle') return null;
  const cfg = parseLevelCfg(lvl.config);
  const offset = lvl.number === 18 ? 0 : 777;
  const s = lvl.number * 10000 + offset;
  const nov = simulateBatch(cfg, 'beginner-easy', 500, s + 101);
  const cas = simulateBatch(cfg, 'easy-moyen', 500, s + 202);
  const exp = simulateBatch(cfg, 'moyen', 500, s + 303);

  const b = lvl.calibrationBand ?? {};
  const novCheck = checkBand(nov.winRate, b.novice);
  const casCheck = checkBand(cas.winRate, b.casual);
  const expCheck = checkBand(exp.winRate, b.expert);
  const status = novCheck.ok && casCheck.ok && expCheck.ok ? 'OK' : '[HORS BANDE]';
  return {
    lvl,
    expertRate: exp.winRate,
    casualRate: cas.winRate,
    noviceRate: nov.winRate,
    avgMoves: cas.avgMoves,
    avgStars: cas.avgStars,
    status,
  };
}

function printUnifiedCurve(allLevels: readonly RawLevel[], evalMap: Map<number, LevelEval>): void {
  console.log('\n--- Courbe de difficulté complète (Taux de victoire occasionnel) ---');
  for (const lvl of allLevels) {
    const ev = evalMap.get(lvl.number);
    const p = (lvl.pacing ?? 'rise').padEnd(6);
    const num = lvl.number.toString().padStart(2);
    if (ev) {
      const bars = Math.round(ev.casualRate / 4);
      const visual = '='.repeat(bars).padEnd(25, ' ');
      console.log(
        `Lvl ${num} [${p}] : ${ev.casualRate.toFixed(1).padStart(5)}% [${visual}] (Stars: ${ev.avgStars.toFixed(1)})`,
      );
    } else {
      const label = lvl.pacing === 'puzzle' ? 'Puzzle' : 'Solo / Tuto';
      console.log(`Lvl ${num} [${p}] :   ---  [${label.padEnd(25, ' ')}] (Stars:  ---)`);
    }
  }
}

function runReport(): void {
  console.log('='.repeat(100));
  console.log('FOURANDSQUARE - RAPPORT DE CALIBRATION & PACING GLOBAL (1 À 72)');
  console.log('='.repeat(100));
  console.log(
    'Chap  Niveau   Pacing    Grille IA                 Win% Casual     Coups  Stars  Statut',
  );
  console.log('-'.repeat(100));

  const dataDir = path.resolve(__dirname, '../../../apps/mobile/src/modules/adventure/data');
  const allLevels: RawLevel[] = [];
  const allEvaluations: (LevelEval | null)[] = [];
  const chapterEvals: LevelEval[][] = [];
  const evalMap = new Map<number, LevelEval>();

  for (const file of CHAPTER_FILES) {
    const filePath = path.join(dataDir, file);
    if (!fs.existsSync(filePath)) continue;
    const chapter = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as RawChapter;
    const currentChapterEvals: LevelEval[] = [];

    for (const lvl of chapter.levels) {
      allLevels.push(lvl);
      const cfg = parseLevelCfg(lvl.config);
      const valRes = validateLevel(cfg, {
        number: lvl.number,
        pacing: lvl.pacing,
        isBoss: lvl.pacing === 'boss',
      });
      const ev = evalLevel(lvl);
      allEvaluations.push(ev);
      if (ev) {
        currentChapterEvals.push(ev);
        evalMap.set(lvl.number, ev);
      }
      printRow(chapter.number, lvl, ev, valRes.valid);
    }
    chapterEvals.push(currentChapterEvals);
  }

  printUnifiedCurve(allLevels, evalMap);
  checkZumaCycle(chapterEvals, allEvaluations);
  console.log('='.repeat(100));
}

runReport();
