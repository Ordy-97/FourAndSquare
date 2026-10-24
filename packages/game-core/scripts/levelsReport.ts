import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { LevelConfig, RandomPort } from '../src/index.js';
import { applyMove, createAi, createGame, parseLevelConfig } from '../src/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface RawLevel {
  id: string;
  number: number;
  nameKey: string;
  config: Record<string, unknown>;
}

interface RawChapter {
  id: string;
  number: number;
  levels: RawLevel[];
}

function createFastRng(seed = 123456789): RandomPort {
  let s = seed;
  return {
    next(): number {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    },
  };
}

function simulateMatch(
  config: LevelConfig,
  p1Profile: 'easy-moyen' | 'easy-beginner',
  rng: RandomPort,
): boolean {
  const human = createAi(p1Profile, rng);
  const ai = createAi(config.iaLevel, rng, config.aiStyle);
  let state = createGame(config);
  let isExtraTurn = false;

  while (!state.endResult.isGameOver) {
    const activeAi = state.activePlayer === 'player1' ? human : ai;
    const move = activeAi.chooseMove(state, { isExtraTurn });
    if (!move) break;
    const res = applyMove(state, move);
    state = res.state;
    isExtraTurn = res.extraTurn;
  }

  return state.endResult.winner === 'player1';
}

function simulateBatch(
  config: LevelConfig,
  p1Profile: 'easy-moyen' | 'easy-beginner',
  games = 300,
): number {
  const rng = createFastRng(Date.now() + Math.floor(Math.random() * 100000));
  let wins = 0;
  for (let i = 0; i < games; i += 1) {
    if (simulateMatch(config, p1Profile, rng)) wins += 1;
  }
  return (wins / games) * 100;
}

function printHeader(): void {
  console.log('='.repeat(95));
  console.log("FOURANDSQUARE - RAPPORT DE CALIBRATION DES NIVEAUX CONTRE L'IA");
  console.log(
    'Bandes cibles : Référence (easy-moyen) : 70 - 90% | Faible (easy-beginner) : 40 - 70%',
  );
  console.log('='.repeat(95));
  console.log(
    'Niveau'.padEnd(10) +
      'Grille'.padEnd(8) +
      'IA (Niv / Style)'.padEnd(20) +
      'Réf (70-90%)'.padEnd(16) +
      'Faible (40-70%)'.padEnd(18) +
      'Statut',
  );
  console.log('-'.repeat(95));
}

function parseLevelCfg(raw: Record<string, unknown>): LevelConfig {
  try {
    return parseLevelConfig(raw);
  } catch {
    const fallback = { ...raw, iaLevel: raw.iaLevel ?? 0, stars: undefined };
    return parseLevelConfig(fallback);
  }
}

function formatRow(lvlNum: number, cfg: LevelConfig, refWin: number, weakWin: number): string {
  const refOk = refWin >= 70 && refWin <= 90;
  const weakOk = weakWin >= 40 && weakWin <= 70;
  const status = refOk && weakOk ? 'OK' : '[HORS BANDE]';
  const levelStr = `Lvl ${lvlNum}`.padEnd(10);
  const gridStr = `${cfg.nbRow}x${cfg.nbCol}`.padEnd(8);
  const aiStr = `Lvl ${cfg.iaLevel} (${cfg.aiStyle ?? 'balanced'})`.padEnd(20);
  const refStr = `${refWin.toFixed(1)}% ${refOk ? '✓' : '✗'}`.padEnd(16);
  const weakStr = `${weakWin.toFixed(1)}% ${weakOk ? '✓' : '✗'}`.padEnd(18);
  return `${levelStr}${gridStr}${aiStr}${refStr}${weakStr}${status}`;
}

function evaluateLevel(lvl: RawLevel): void {
  if (lvl.config.only === true) return;
  const cfg = parseLevelCfg(lvl.config);
  const refWin = simulateBatch(cfg, 'easy-moyen', 300);
  const weakWin = simulateBatch(cfg, 'easy-beginner', 300);
  console.log(formatRow(lvl.number, cfg, refWin, weakWin));
}

function runReport(): void {
  const dataDir = path.resolve(__dirname, '../../../apps/mobile/src/modules/adventure/data');
  const chapterFiles = ['chapter-1.json', 'chapter-2.json'];
  printHeader();

  for (const file of chapterFiles) {
    const filePath = path.join(dataDir, file);
    if (!fs.existsSync(filePath)) continue;
    const content = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as RawChapter;
    for (const lvl of content.levels) {
      evaluateLevel(lvl);
    }
  }
  console.log('='.repeat(95));
}

runReport();
