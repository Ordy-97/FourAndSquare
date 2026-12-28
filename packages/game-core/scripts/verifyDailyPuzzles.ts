import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DAILY_DIFFICULTY_CONFIG,
  DAILY_GREEDY_FAILED_MOVES,
  dailyPuzzlePoolSchema,
  replaySolutionCheck,
  solvePuzzle,
  toDailyLevelConfig,
} from '../src/index.js';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const POOL_PATH = resolve(
  SCRIPT_DIR,
  '../../../apps/mobile/src/modules/daily/data/dailyPuzzles.v2.json',
);

function main(): void {
  const started = Date.now();
  const raw = JSON.parse(readFileSync(POOL_PATH, 'utf8')) as unknown;
  const pool = dailyPuzzlePoolSchema.parse(raw);
  let failures = 0;

  for (const entry of pool.puzzles) {
    const cfg = toDailyLevelConfig(entry);
    const solver = solvePuzzle(cfg, {
      maxMoves: DAILY_DIFFICULTY_CONFIG.maxOptimum,
      maxSolutions: DAILY_DIFFICULTY_CONFIG.maxOptimalSolutions + 1,
    });
    const greedy = solver.greedyMoves > 0 ? solver.greedyMoves : DAILY_GREEDY_FAILED_MOVES;
    const replay = replaySolutionCheck(cfg, entry.sampleSolution);

    const issues: string[] = [];
    if (!solver.isPlayable) issues.push('not playable');
    if (solver.optimum !== entry.optimum)
      issues.push(`optimum ${solver.optimum} != ${entry.optimum}`);
    if (solver.optimalCount !== entry.optimalCount) {
      issues.push(`optimalCount ${solver.optimalCount} != ${entry.optimalCount}`);
    }
    if (greedy !== entry.greedyMoves) issues.push(`greedy ${greedy} != ${entry.greedyMoves}`);
    if (!replay.won) issues.push('sampleSolution did not win');

    if (issues.length > 0) {
      failures += 1;
      console.error(`FAIL ${entry.id} (${entry.families.join('+')}): ${issues.join(', ')}`);
    }
  }

  console.log(
    `Verified ${pool.puzzles.length} daily v2 puzzles in ${Date.now() - started}ms (${failures} failure(s))`,
  );
  if (failures > 0) process.exit(1);
}

main();
