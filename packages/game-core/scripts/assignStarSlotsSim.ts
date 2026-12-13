import {
  applyMove,
  createAi,
  createGame,
  detectMotifs,
  MOTIF_IDS,
  parseLevelConfig,
  TODO_SPEC_MOTIF_SIM_MIN_RATE,
  type GameState,
  type LevelConfig,
  type MotifId,
} from '../src/index.js';
import { createFastRng } from './levelsReportSim.js';

const TACTICAL_PRIORITY: readonly MotifId[] = [
  'gold',
  'nested',
  'giant',
  'chain',
  'fork',
  'wall',
  'comeback',
];

export function isMotifEligibleForConfig(motifId: MotifId, cfg: LevelConfig): boolean {
  if (motifId === 'gold') return cfg.modifiers.some((m) => m.type === 'gold');
  if (motifId === 'wall' || motifId === 'comeback') return !cfg.only;
  if (motifId === 'giant') return cfg.nbRow >= 5 && cfg.nbCol >= 5;
  if (motifId === 'nested') return cfg.nbRow >= 4 && cfg.nbCol >= 4;
  return true;
}

function simulateSingleCasualGame(
  cfg: LevelConfig,
  seed: number,
): { readonly won: boolean; readonly motifs: ReadonlySet<MotifId> } {
  const rng = createFastRng(seed);
  const human = createAi('easy-moyen', rng);
  const ai = createAi(cfg.iaLevel, rng, cfg.aiStyle);
  const history: GameState[] = [];
  let state = createGame(cfg);
  let isExtraTurn = false;
  let guard = 0;

  while (!state.endResult.isGameOver && guard < 200) {
    guard += 1;
    const actor = state.activePlayer === 'player1' ? human : ai;
    const move = actor.chooseMove(state, { isExtraTurn });
    if (!move) break;
    history.push(state);
    const res = applyMove(state, move);
    state = res.state;
    isExtraTurn = res.extraTurn;
  }

  const won = state.endResult.winner === 'player1';
  const detected = detectMotifs(history, state, { localPlayer: 'player1', bonusUsed: [] });
  return { won, motifs: new Set(detected.map((d) => d.motifId)) };
}

export function measureMotifRates(
  rawConfig: Record<string, unknown>,
  levelNumber: number,
  games = 60,
): { readonly wins: number; readonly rates: Record<MotifId, number>; readonly cfg: LevelConfig } {
  const cfg = parseLevelConfig(rawConfig);
  const counts = Object.fromEntries(MOTIF_IDS.map((id) => [id, 0])) as Record<MotifId, number>;
  let wins = 0;

  for (let i = 0; i < games; i += 1) {
    const sim = simulateSingleCasualGame(cfg, levelNumber * 1009 + i * 37 + 13);
    if (!sim.won) continue;
    wins += 1;
    for (const id of sim.motifs) {
      counts[id] += 1;
    }
  }

  const rates = Object.fromEntries(
    MOTIF_IDS.map((id) => [id, wins > 0 ? counts[id] / wins : 0]),
  ) as Record<MotifId, number>;
  return { wins, rates, cfg };
}

export function pickMotifForLevel(
  cfg: LevelConfig,
  rates: Record<MotifId, number>,
  wins: number,
  levelNumber: number,
): MotifId {
  if (wins === 0) return 'cool';
  const qualifying = TACTICAL_PRIORITY.filter(
    (id) => isMotifEligibleForConfig(id, cfg) && rates[id] >= TODO_SPEC_MOTIF_SIM_MIN_RATE,
  );
  if (qualifying.length === 0) return 'cool';
  // Prefer gold on gold levels if feasible; otherwise rotate deterministically for variety.
  if (qualifying.includes('gold') && levelNumber % 2 === 0) return 'gold';
  const chosen = qualifying[levelNumber % qualifying.length];
  return chosen ?? 'cool';
}
