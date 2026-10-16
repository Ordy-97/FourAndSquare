import { AI_PROFILES, AI_PROFILE_KEYS, type RandomPort } from '../src/index.js';
import { type MatchOutcome, type PairConfig, simulatePair } from './simMatch.js';

function createLcg(seed: number): RandomPort {
  let s = seed >>> 0;
  return {
    next: () => {
      s = (1664525 * s + 1013904223) >>> 0;
      return s / 4294967296;
    },
  };
}

interface SimulationRow {
  readonly line: string;
  readonly isStronger: boolean;
}

function formatTableRow(
  size: number,
  pair: readonly [string, string],
  games: number,
  res: MatchOutcome,
): SimulationRow {
  const [lowerKey, higherKey] = pair;
  const decisive = res.higherWins + res.lowerWins;
  const winPct = decisive > 0 ? (res.higherWins / decisive) * 100 : 0;
  const isStronger = winPct > 50;
  const status = isStronger ? '✓ OK' : '⚠ WEAK';
  const matchup = `${higherKey} vs ${lowerKey}`.padEnd(25);
  const pctStr = `${winPct.toFixed(1)}%`.padStart(6);
  const line = `| ${size}x${size}  | ${matchup} | ${games.toString().padStart(5)} | ${res.higherWins.toString().padStart(6)} | ${res.lowerWins.toString().padStart(5)} | ${res.draws.toString().padStart(4)} | ${pctStr}   | ${status}   |`;
  return { line, isStronger };
}

function simulateTierPair(
  size: number,
  pair: readonly [string, string],
  games: number,
  rng: RandomPort,
): SimulationRow {
  const [lowerKey, higherKey] = pair;
  const cfg: PairConfig = {
    pHigher: AI_PROFILES[higherKey as keyof typeof AI_PROFILES],
    pLower: AI_PROFILES[lowerKey as keyof typeof AI_PROFILES],
    gridSize: size,
  };
  const res = simulatePair(cfg, games, rng);
  return formatTableRow(size, pair, games, res);
}

function buildAdjacentPairs(): Array<readonly [string, string]> {
  const pairs: Array<readonly [string, string]> = [];
  for (let i = 0; i < AI_PROFILE_KEYS.length - 1; i++) {
    const lower = AI_PROFILE_KEYS[i];
    const higher = AI_PROFILE_KEYS[i + 1];
    if (lower && higher) pairs.push([lower, higher]);
  }
  return pairs;
}

function printTableHeaders(): void {
  console.log('\n=== FourAndSquare AI Tournament Simulation ===\n');
  console.log(
    '| Grid | Matchup (Higher vs Lower) | Games | Higher | Lower | Draw | Win Rate | Status |',
  );
  console.log(
    '|:----:|:--------------------------|:-----:|:------:|:-----:|:----:|:--------:|:------:|',
  );
}

function printTableFooter(allDominated: boolean): void {
  console.log('\n-------------------------------------------------------------');
  if (allDominated) {
    console.log(
      'RESULT: SUCCESS - Every higher tier is strictly stronger than the previous one.\n',
    );
  } else {
    console.warn('RESULT: WARNING - At least one tier failed to achieve >50% decisive win rate.\n');
  }
}

function simulateGridSize(
  size: number,
  pairs: ReadonlyArray<readonly [string, string]>,
  games: number,
  rng: RandomPort,
): boolean {
  let gridDominated = true;
  for (const pair of pairs) {
    const row = simulateTierPair(size, pair, games, rng);
    console.log(row.line);
    if (!row.isStronger) gridDominated = false;
  }
  return gridDominated;
}

export function runSimulation(gamesPerPair = 500): boolean {
  const rng = createLcg(42);
  const gridSizes = [5, 8, 9];
  const pairs = buildAdjacentPairs();
  let allHigherDominated = true;

  printTableHeaders();
  for (const size of gridSizes) {
    const ok = simulateGridSize(size, pairs, gamesPerPair, rng);
    if (!ok) allHigherDominated = false;
  }
  printTableFooter(allHigherDominated);

  return allHigherDominated;
}

runSimulation();
