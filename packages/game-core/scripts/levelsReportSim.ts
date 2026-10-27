import type { LevelConfig, RandomPort } from '../src/index.js';
import { applyMove, createAi, createGame, parseLevelConfig } from '../src/index.js';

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

export function simulateBatch(
  config: LevelConfig,
  p1Profile: CalibrationProfile,
  games = 300,
  seed?: number,
): number {
  const salt = p1Profile === 'beginner-easy' ? 101 : p1Profile === 'easy-moyen' ? 202 : 303;
  const initialSeed = seed ?? 987654321 + config.nbRow * 1000 + config.iaLevel * 10 + salt;
  const rng = createFastRng(initialSeed);
  let wins = 0;
  for (let i = 0; i < games; i += 1) {
    if (simulateMatch(config, p1Profile, rng)) wins += 1;
  }
  return (wins / games) * 100;
}

export function parseLevelCfg(raw: Record<string, unknown>): LevelConfig {
  try {
    return parseLevelConfig(raw);
  } catch {
    return parseLevelConfig({ ...raw, iaLevel: raw.iaLevel ?? 0, stars: undefined });
  }
}
