import { createGame, applyMove, legalMoves } from '../src/turn/index.js';
import { createAi } from '../src/ai/createAi.js';
import { computeAdaptiveTuning } from '../src/ai/adaptive.js';
import { parseLevelConfig } from '../src/config/index.js';
import { AI_PROFILES } from '../src/ai/profiles.js';

function createPrng(seed: number) {
  let s = seed;
  return {
    next: () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    },
  };
}

interface MatchParams {
  readonly configInput: unknown;
  readonly playerProfile: (typeof AI_PROFILES)[keyof typeof AI_PROFILES];
  readonly aiProfileKey: keyof typeof AI_PROFILES;
  readonly failStreak: number;
  readonly seed: number;
}

function simulateMatch(params: MatchParams): boolean {
  const { configInput, playerProfile, aiProfileKey, failStreak, seed } = params;
  let game = createGame(parseLevelConfig(configInput));
  const playerAi = createAi(playerProfile, createPrng(seed * 2 + 1));
  const ai = createAi(aiProfileKey, createPrng(seed * 2 + 2));
  const tuning = computeAdaptiveTuning(ai.profile, failStreak);

  let turns = 0;
  while (!game.endResult.isGameOver && turns < 200) {
    turns++;
    const move =
      game.activePlayer === 'player1'
        ? playerAi.chooseMove(game)
        : ai.chooseMove(game, {
            attackDelta: tuning.attackDelta,
            defenseDelta: tuning.defenseDelta,
          });
    const target = move ?? legalMoves(game)[0];
    if (!target) break;
    game = applyMove(game, target, 0).state;
  }
  return game.endResult.winner === 'player1';
}

interface BenchmarkParams {
  readonly levelName: string;
  readonly config: unknown;
  readonly aiProfileKey: keyof typeof AI_PROFILES;
  readonly playerProfile: (typeof AI_PROFILES)[keyof typeof AI_PROFILES];
  readonly games?: number;
}

function runBenchmark(params: BenchmarkParams): { rate0: number; rate5: number; delta: number } {
  const { levelName, config, aiProfileKey, playerProfile, games = 200 } = params;
  let wins0 = 0;
  let wins5 = 0;
  for (let i = 0; i < games; i++) {
    const seed = i * 17 + 1;
    if (simulateMatch({ configInput: config, playerProfile, aiProfileKey, failStreak: 0, seed }))
      wins0++;
    if (simulateMatch({ configInput: config, playerProfile, aiProfileKey, failStreak: 5, seed }))
      wins5++;
  }
  const rate0 = (wins0 / games) * 100;
  const rate5 = (wins5 / games) * 100;
  const delta = rate5 - rate0;
  console.log(
    `${levelName.padEnd(35)} | Streak 0: ${rate0.toFixed(1).padStart(5)}% | Streak 5: ${rate5.toFixed(1).padStart(5)}% | Delta: +${delta.toFixed(1)}%`,
  );
  return { rate0, rate5, delta };
}

const mkCfg = (size: number, iaLevel: number, totalPoint: number) => ({
  nbRow: size,
  nbCol: size,
  only: false,
  iaLevel,
  victoryCondition: 'targetScore',
  totalPoint,
});

const REF_LEVELS = [
  { name: 'Niveau 11 (6x6 easy, target 3)', config: mkCfg(6, 4, 3), ai: 'easy' as const },
  { name: 'Niveau 13 (6x6 easy, target 3)', config: mkCfg(6, 4, 3), ai: 'easy' as const },
  {
    name: 'Niveau 18 (7x7 easy-moyen, target 4)',
    config: mkCfg(7, 5, 4),
    ai: 'easy-moyen' as const,
  },
];

export function main(): void {
  console.log('--- Simulation de Régulation Adaptative (3 niveaux de référence) ---');
  let allValid = true;
  for (const lvl of REF_LEVELS) {
    const res = runBenchmark({
      levelName: lvl.name,
      config: lvl.config,
      aiProfileKey: lvl.ai,
      playerProfile: AI_PROFILES['easy-moyen'],
    });
    if (res.delta < 8.0) {
      console.error(`[FAIL] ${lvl.name} delta < 8 points (+${res.delta.toFixed(1)}%)`);
      allValid = false;
    }
    if (res.rate5 > 90.0) {
      console.error(`[FAIL] ${lvl.name} streak 5 rate > 90% (${res.rate5.toFixed(1)}%)`);
      allValid = false;
    }
  }
  if (!allValid) process.exit(1);
  console.log("\n[PASS] Tous les niveaux augmentent d'au moins 8 points sans dépasser 90%.");
}

main();
