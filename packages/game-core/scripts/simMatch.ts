import { applyMove, createAi, createGame, type AiProfile, type RandomPort } from '../src/index.js';

export interface MatchOutcome {
  higherWins: number;
  lowerWins: number;
  draws: number;
}

export interface PairConfig {
  readonly pHigher: AiProfile;
  readonly pLower: AiProfile;
  readonly gridSize: number;
}

function resolveSimOutcome(
  winner: string | null | undefined,
  higherIsP1: boolean,
): 'higher' | 'lower' | 'draw' {
  if (winner === 'draw') return 'draw';
  const won = (higherIsP1 && winner === 'player1') || (!higherIsP1 && winner === 'player2');
  return won ? 'higher' : 'lower';
}

function playSingleMatch(
  cfg: PairConfig,
  higherIsP1: boolean,
  rng: RandomPort,
): 'higher' | 'lower' | 'draw' {
  const ai1 = createAi(higherIsP1 ? cfg.pHigher : cfg.pLower, rng);
  const ai2 = createAi(higherIsP1 ? cfg.pLower : cfg.pHigher, rng);
  let state = createGame({ nbRow: cfg.gridSize, nbCol: cfg.gridSize });
  let isExtraTurn = false;

  while (!state.endResult.isGameOver) {
    const activeAi = state.activePlayer === 'player1' ? ai1 : ai2;
    const move = activeAi.chooseMove(state, { isExtraTurn });
    if (!move) break;
    const res = applyMove(state, move);
    state = res.state;
    isExtraTurn = res.extraTurn;
  }

  return resolveSimOutcome(state.endResult.winner, higherIsP1);
}

export function simulatePair(cfg: PairConfig, games: number, rng: RandomPort): MatchOutcome {
  let higherWins = 0;
  let lowerWins = 0;
  let draws = 0;
  for (let g = 0; g < games; g++) {
    const outcome = playSingleMatch(cfg, g % 2 === 0, rng);
    if (outcome === 'higher') higherWins++;
    else if (outcome === 'lower') lowerWins++;
    else draws++;
  }
  return { higherWins, lowerWins, draws };
}
