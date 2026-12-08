import type { Point } from '../../grid/index.js';
import { searchPerceptionPuzzle } from '../puzzleSearch/index.js';
import { solvePuzzle } from '../solver/index.js';
import type { DailyPuzzleEntry } from './types.js';

export function canonicalPreKey(size: number, target: number, preList: readonly Point[]): string {
  const sorted = [...preList]
    .sort((a, b) => (a.row !== b.row ? a.row - b.row : a.col - b.col))
    .map((p) => `${p.row},${p.col}`)
    .join(';');
  return `${size}:${target}:${sorted}`;
}

export function tryPerceptionPuzzle(
  index: number,
  seedCursor: { value: number },
  seenKeys: Set<string>,
): DailyPuzzleEntry | null {
  for (let attempt = 0; attempt < 25; attempt += 1) {
    seedCursor.value += 1;
    try {
      const res = searchPerceptionPuzzle(seedCursor.value);
      const preList = res.config.preList.map((d) => d.point);
      const key = canonicalPreKey(6, res.config.totalPoint, preList);
      if (seenKeys.has(key)) continue;
      const solverRes = solvePuzzle(res.config);
      const firstSol = solverRes.optimalSolutions[0];
      if (!solverRes.isPlayable || !firstSol) continue;
      if (solverRes.optimalCount > 1 && solverRes.optimum >= solverRes.greedyMoves) continue;
      seenKeys.add(key);
      return {
        id: `daily-${String(index + 1).padStart(3, '0')}`,
        tier: 3,
        nbRow: 6,
        nbCol: 6,
        totalPoint: res.config.totalPoint,
        coups: res.config.coups ?? solverRes.optimum + 2,
        optimum: solverRes.optimum,
        greedyMoves: solverRes.greedyMoves,
        optimalCount: solverRes.optimalCount,
        preList,
        sampleSolution: [...firstSol],
      };
    } catch {
      // Try next perception seed
    }
  }
  return null;
}
