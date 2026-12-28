import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DAILY_DIFFICULTY_CONFIG,
  DAILY_EPOCH_UTC,
  DAILY_FAMILY_IDS,
  DAILY_POOL_SIZE,
  dailyPuzzlePoolSchema,
  getDiscoveryDayIndices,
  parseUtcDateMs,
  planDailyCalendar,
  toUtcDateKey,
  type DailyFamilyId,
  type DailyPuzzleEntry,
  type DailySlotPlan,
} from '../src/index.js';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const WORKER_SCRIPT = resolve(SCRIPT_DIR, 'dailyWorker.ts');
const OUT_PATH = resolve(
  SCRIPT_DIR,
  '../../../apps/mobile/src/modules/daily/data/dailyPuzzles.v2.json',
);
const BASE_SEED = 20261228;

function median(values: readonly number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2
    : (sorted[mid] ?? 0);
}

function addDaysUtc(epochUtc: string, offsetDays: number): string {
  return toUtcDateKey(parseUtcDateMs(epochUtc) + offsetDays * 86_400_000);
}

function runWorker(inputPath: string, outputPath: string): Promise<DailyPuzzleEntry[]> {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(
      process.execPath,
      ['--import', 'tsx', WORKER_SCRIPT, inputPath, outputPath],
      { cwd: resolve(SCRIPT_DIR, '..'), stdio: 'inherit' },
    );
    child.on('error', reject);
    child.on('exit', (code) => {
      if (code !== 0) reject(new Error(`Worker exited with code ${code}`));
      else resolvePromise(JSON.parse(readFileSync(outputPath, 'utf8')) as DailyPuzzleEntry[]);
    });
  });
}

async function generateParallel(plans: readonly DailySlotPlan[]): Promise<DailyPuzzleEntry[]> {
  const workerCount = Math.max(1, Math.min(cpus().length, 4));
  const buckets: DailySlotPlan[][] = Array.from({ length: workerCount }, () => []);
  const ordered = [...plans].sort(
    (a, b) => Number(b.family === 'anchor') - Number(a.family === 'anchor'),
  );
  ordered.forEach((p, idx) => buckets[idx % workerCount]?.push(p));
  const tmpDir = mkdtempSync(join(tmpdir(), 'fas-daily-'));
  try {
    const jobs = buckets.map((bucket, i) => {
      const inPath = join(tmpDir, `in-${i}.json`);
      const outPath = join(tmpDir, `out-${i}.json`);
      writeFileSync(inPath, JSON.stringify({ baseSeed: BASE_SEED, plans: bucket }), 'utf8');
      return runWorker(inPath, outPath);
    });
    const chunks = await Promise.all(jobs);
    return chunks.flat().sort((a, b) => a.id.localeCompare(b.id));
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

function printFamilyStats(puzzles: readonly DailyPuzzleEntry[]): void {
  const globalMed = median(puzzles.map((p) => p.difficulty));
  console.log(`\nGlobal median difficulty: ${globalMed.toFixed(1)}`);
  console.log(
    'Family         | Count | Opt(4/5) | AvgGap | Sols1/2 | BotRate(min-max) | MedDiff | Dev%',
  );
  console.log(
    '---------------+-------+----------+--------+---------+------------------+---------+------',
  );
  for (const fam of DAILY_FAMILY_IDS) {
    const items = puzzles.filter((p) => p.family === fam);
    const med = median(items.map((p) => p.difficulty));
    const dev = globalMed > 0 ? ((med - globalMed) / globalMed) * 100 : 0;
    const rates = items.map((p) => p.botSolveRate);
    const optPair = `${items.filter((p) => p.optimum === 4).length}/${items.filter((p) => p.optimum === 5).length}`;
    const solPair = `${items.filter((p) => p.optimalCount === 1).length}/${items.filter((p) => p.optimalCount === 2).length}`;
    const avgGap = items.length
      ? items.reduce((s, p) => s + (p.greedyMoves - p.optimum), 0) / items.length
      : 0;
    const range = rates.length
      ? `${(Math.min(...rates) * 100).toFixed(1)}-${(Math.max(...rates) * 100).toFixed(1)}%`
      : '0%';
    console.log(
      `${fam.padEnd(14)} | ${String(items.length).padStart(5)} | ${optPair.padStart(8)} | ${avgGap.toFixed(1).padStart(6)} | ${solPair.padStart(7)} | ${range.padStart(16)} | ${med.toFixed(1).padStart(7)} | ${dev >= 0 ? '+' : ''}${dev.toFixed(1)}%`,
    );
  }
}

function printDiscoveryAndSample(puzzles: readonly DailyPuzzleEntry[]): void {
  console.log('\nDiscovery days:');
  for (const [fam, idx] of getDiscoveryDayIndices(puzzles).entries()) {
    console.log(
      `  - ${fam.padEnd(14)} day ${String(idx + 1).padStart(3)} (${addDaysUtc(DAILY_EPOCH_UTC, idx)})`,
    );
  }
  console.log('\nFirst 14 challenges (2026-12-28 to 2027-01-10):');
  console.log(
    'Date       | ID     | Family         | Grid | Opt | Coups | Greedy | Sols | Decoys | Bot%  | Diff',
  );
  for (const [i, p] of puzzles.slice(0, 14).entries()) {
    console.log(
      `${addDaysUtc(DAILY_EPOCH_UTC, i)} | ${p.id} | ${p.families.join('+').padEnd(14)} | ${p.nbRow}x${p.nbCol}  |  ${p.optimum}  |   ${p.coups}   | ${String(p.greedyMoves).padStart(6)} |  ${p.optimalCount}   | ${String(p.decoyCount).padStart(6)} | ${(p.botSolveRate * 100).toFixed(1).padStart(5)} | ${p.difficulty.toFixed(1)}`,
    );
  }
}

function printSummary(puzzles: readonly DailyPuzzleEntry[]): void {
  const dc = DAILY_DIFFICULTY_CONFIG;
  const outOfBand = puzzles.filter(
    (p) => p.botSolveRate < dc.botSolveRateMin || p.botSolveRate > dc.botSolveRateMax,
  ).length;
  const greedySolved = puzzles.filter((p) => p.greedyMoves <= p.optimum).length;
  const combos = puzzles.filter((p) => p.families.length === 2).length;
  const fams = new Set<DailyFamilyId>(puzzles.flatMap((p) => p.families));
  console.log(
    `\nSummary: total=${puzzles.length}, families=${fams.size}/10, combos=${combos}, greedySolved=${greedySolved}, outOfBand=${outOfBand}`,
  );
}

async function main(): Promise<void> {
  const started = Date.now();
  const plans = planDailyCalendar(DAILY_POOL_SIZE, BASE_SEED);
  const puzzles = await generateParallel(plans);
  const pool = dailyPuzzlePoolSchema.parse({ version: 2, epochUtc: DAILY_EPOCH_UTC, puzzles });
  mkdirSync(dirname(OUT_PATH), { recursive: true });
  writeFileSync(OUT_PATH, JSON.stringify(pool) + '\n', 'utf8');
  console.log(
    `\nGenerated ${pool.puzzles.length} daily v2 puzzles in ${Date.now() - started}ms (${(statSync(OUT_PATH).size / 1024).toFixed(1)} KiB)`,
  );
  printSummary(pool.puzzles);
  printFamilyStats(pool.puzzles);
  printDiscoveryAndSample(pool.puzzles);
}

void main();
