import type { LevelConfig, RandomPort } from '../src/index.js';
import { applyMove, computeStars, createAi, createGame, parseLevelConfig } from '../src/index.js';

export type CalibrationProfile = 'moyen' | 'easy-moyen' | 'beginner-easy';

export interface RawLevel {
  id: string;
  number: number;
  nameKey: string;
  pacing?: 'rise' | 'peak' | 'rest' | 'boss' | 'puzzle';
  calibrationBand?: {
    expert?: [number, number];
    casual?: [number, number];
    novice?: [number, number];
  };
  config: Record<string, unknown>;
}

export interface RawChapter {
  id: string;
  number: number;
  levels: RawLevel[];
}

export interface SimBatchResult {
  readonly winRate: number;
  readonly avgMoves: number;
  readonly avgStars: number;
  readonly stars0: number;
  readonly stars1: number;
  readonly stars2: number;
  readonly stars3: number;
}

export function createFastRng(seed = 123456789): RandomPort {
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
  p1Profile: CalibrationProfile,
  rng: RandomPort,
): { won: boolean; moves: number; stars: number } {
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

  const won = state.endResult.winner === 'player1';
  const margin = state.scores.player1 - state.scores.player2;
  const stars = computeStars(state.endResult, config, { movesUsed: state.movesCount, margin });
  return { won, moves: state.movesCount, stars };
}

const SALT_MAP: Record<CalibrationProfile, number> = {
  'beginner-easy': 101,
  'easy-moyen': 202,
  moyen: 303,
};

export function simulateBatch(
  config: LevelConfig,
  p1Profile: CalibrationProfile,
  games = 500,
  seed?: number,
): SimBatchResult {
  const salt = SALT_MAP[p1Profile];
  const initialSeed =
    seed !== undefined ? seed : 987654321 + config.nbRow * 1000 + config.iaLevel * 10 + salt;
  const rng = createFastRng(initialSeed);
  let wins = 0;
  let totalMoves = 0;
  let totalStars = 0;
  const dist: [number, number, number, number] = [0, 0, 0, 0];

  for (let i = 0; i < games; i += 1) {
    const res = simulateMatch(config, p1Profile, rng);
    if (res.won) wins += 1;
    totalMoves += res.moves;
    totalStars += res.stars;
    dist[res.stars] += 1;
  }

  return {
    winRate: (wins / games) * 100,
    avgMoves: totalMoves / games,
    avgStars: totalStars / games,
    stars0: dist[0],
    stars1: dist[1],
    stars2: dist[2],
    stars3: dist[3],
  };
}

export function parseLevelCfg(raw: Record<string, unknown>): LevelConfig {
  try {
    return parseLevelConfig(raw);
  } catch {
    return parseLevelConfig({ ...raw, iaLevel: raw.iaLevel ?? 0, stars: undefined });
  }
}
