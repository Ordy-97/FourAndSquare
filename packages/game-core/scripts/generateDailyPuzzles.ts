import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DAILY_EPOCH_UTC, dailyPuzzlePoolSchema, generateDailyPuzzlePool } from '../src/index.js';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = resolve(
  SCRIPT_DIR,
  '../../../apps/mobile/src/modules/daily/data/dailyPuzzles.v1.json',
);

function main(): void {
  const started = Date.now();
  const puzzles = generateDailyPuzzlePool(120);
  const pool = dailyPuzzlePoolSchema.parse({
    version: 1,
    epochUtc: DAILY_EPOCH_UTC,
    puzzles,
  });

  mkdirSync(dirname(OUT_PATH), { recursive: true });
  writeFileSync(OUT_PATH, JSON.stringify(pool, null, 2) + '\n', 'utf8');
  console.log(
    `Generated ${pool.puzzles.length} validated daily puzzles in ${Date.now() - started}ms`,
  );
}

main();
