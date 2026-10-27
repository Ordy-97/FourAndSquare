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
  const config = parseLevelConfig(configInput);
  let game = createGame(config);
  const prngPlayer = createPrng(seed * 2 + 1);
  const prngAi = createPrng(seed * 2 + 2);

  const playerAi = createAi(playerProfile, prngPlayer);
  const ai = createAi(aiProfileKey, prngAi);
  const tuning = computeAdaptiveTuning(ai.profile, failStreak);

  let turns = 0;
  while (!game.endResult.isGameOver && turns < 200) {
    turns++;
    const active = game.activePlayer;
    const move =
      active === 'player1'
        ? playerAi.chooseMove(game)
        : ai.chooseMove(game, {
            attackDelta: tuning.attackDelta,
            defenseDelta: tuning.defenseDelta,
          });
    if (!move) {
      const legal = legalMoves(game);
      if (legal.length === 0) break;
      const fallback = legal[0];
      if (fallback) game = applyMove(game, fallback, 0).state;
    } else {
      game = applyMove(game, move, 0).state;
    }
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
    if (
      simulateMatch({
        configInput: config,
        playerProfile,
        aiProfileKey,
        failStreak: 0,
        seed: i * 17 + 1,
      })
    ) {
      wins0++;
    }
    if (
      simulateMatch({
        configInput: config,
        playerProfile,
        aiProfileKey,
        failStreak: 5,
        seed: i * 17 + 1,
      })
    ) {
      wins5++;
    }
  }
  const rate0 = (wins0 / games) * 100;
  const rate5 = (wins5 / games) * 100;
  const delta = rate5 - rate0;
  console.log(
    `${levelName.padEnd(35)} | Streak 0: ${rate0.toFixed(1).padStart(5)}% | Streak 5: ${rate5.toFixed(1).padStart(5)}% | Delta: +${delta.toFixed(1)}%`,
  );
  return { rate0, rate5, delta };
}

const REF_LEVELS = [
  {
    name: 'Niveau 11 (6x6 easy, target 3)',
    config: {
      nbRow: 6,
      nbCol: 6,
      only: false,
      iaLevel: 4,
      victoryCondition: 'targetScore',
      totalPoint: 3,
    },
    ai: 'easy' as const,
  },
  {
    name: 'Niveau 13 (6x6 easy, target 3)',
    config: {
      nbRow: 6,
      nbCol: 6,
      only: false,
      iaLevel: 4,
      victoryCondition: 'targetScore',
      totalPoint: 3,
    },
    ai: 'easy' as const,
  },
  {
    name: 'Niveau 18 (7x7 easy-moyen, target 4)',
    config: {
      nbRow: 7,
      nbCol: 7,
      only: false,
      iaLevel: 5,
      victoryCondition: 'targetScore',
      totalPoint: 4,
    },
    ai: 'easy-moyen' as const,
  },
];

export function main(): void {
  console.log('--- Simulation de Régulation Adaptative (3 niveaux de référence) ---');
  console.log('Joueur de référence : casual (easy-moyen)\n');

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

  if (!allValid) {
    process.exit(1);
  }
  console.log(
    "\n[PASS] Tous les niveaux de référence augmentent d'au moins 8 points sans dépasser 90%.",
  );
}

main();
