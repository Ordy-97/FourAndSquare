import { readFileSync, writeFileSync } from 'node:fs';
import {
  generateSingleDailyEntry,
  type DailyPuzzleEntry,
  type DailySlotPlan,
} from '../src/index.js';

interface WorkerInput {
  readonly baseSeed: number;
  readonly plans: readonly DailySlotPlan[];
}

function main(): void {
  const inputPath = process.argv[2];
  const outputPath = process.argv[3];
  if (!inputPath || !outputPath) {
    throw new Error('Usage: dailyWorker.ts <input.json> <output.json>');
  }
  const input = JSON.parse(readFileSync(inputPath, 'utf8')) as WorkerInput;
  const seenKeys = new Set<string>();
  const results: DailyPuzzleEntry[] = [];
  for (const plan of input.plans) {
    const entry = generateSingleDailyEntry(
      plan,
      input.baseSeed + plan.index * 7919,
      seenKeys,
      8000,
    );
    results.push(entry);
    console.log(
      `[w] ${entry.id} ${entry.families.join('+')} o=${entry.optimum} s=${entry.optimalCount} b=${entry.botSolveRate} d=${entry.difficulty}`,
    );
  }
  writeFileSync(outputPath, JSON.stringify(results), 'utf8');
}

main();
