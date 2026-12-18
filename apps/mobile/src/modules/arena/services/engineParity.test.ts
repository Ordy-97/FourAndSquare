import { describe, expect, it } from 'vitest';
import {
  applyMove,
  buildArenaLevelConfig,
  computeArenaSettlement,
  createGame,
  skipTurn,
  type ArenaEndReason,
  type ArenaStakeTierId,
  type CellState,
  type PlayerId,
  type Point,
  type Square,
} from '@fourandsquare/game-core';

interface ServerArenaState {
  readonly gridSize: number;
  readonly turnSeconds: number;
  readonly targetScore: number;
  readonly cells: readonly (readonly CellState[])[];
  readonly activePlayer: PlayerId;
  readonly movesCount: number;
  readonly scores: Readonly<Record<PlayerId, number>>;
  readonly completedSquares: readonly Square[];
  readonly isGameOver: boolean;
  readonly endReason: ArenaEndReason | null;
  readonly winner: PlayerId | 'draw' | null;
}

interface ServerEngineModule {
  createArenaGameState(
    gridSize: number,
    turnSeconds: number,
    targetScore: number,
    terrainOpts?: {
      readonly gridRows?: number;
      readonly gridCols?: number;
      readonly squareSizes?: { readonly min?: number };
    },
  ): ServerArenaState;
  applyArenaMove(
    state: ServerArenaState,
    move: Point,
  ): { state: ServerArenaState; newSquares: readonly Square[]; extraTurn: boolean };
  skipArenaTurn(state: ServerArenaState): ServerArenaState;
  computeSettlement(
    tierId: ArenaStakeTierId,
    winner: PlayerId | 'draw',
    scores: Readonly<Record<PlayerId, number>>,
    reason: ArenaEndReason,
  ): unknown;
}

async function loadServerEngine(): Promise<ServerEngineModule> {
  const mods = import.meta.glob('../../../../../../supabase/functions/arena-api/engine.ts');
  const loader = Object.values(mods)[0];
  if (!loader) throw new Error('Server engine module not found');
  return (await loader()) as ServerEngineModule;
}

describe('Server arena-api engine parity with @fourandsquare/game-core', () => {
  it('matches game-core move-by-move including combo extra turns and target score victory', async () => {
    const engine = await loadServerEngine();
    const coreCfg = buildArenaLevelConfig({
      stakeTier: 'classic',
      gridSize: 5,
      turnSeconds: 15,
      targetScore: 3,
    });
    let coreState = createGame(coreCfg);
    let srvState = engine.createArenaGameState(5, 15, 3);

    const moves: readonly Point[] = [
      { row: 0, col: 0 }, // p1
      { row: 4, col: 4 }, // p2
      { row: 0, col: 1 }, // p1
      { row: 4, col: 3 }, // p2
      { row: 1, col: 0 }, // p1
      { row: 3, col: 4 }, // p2
      { row: 1, col: 1 }, // p1 -> 1st square (0,0)-(1,1) -> extraTurn!
      { row: 0, col: 2 }, // p1 bonus
      { row: 2, col: 4 }, // p2
      { row: 1, col: 2 }, // p1 -> 2nd square (0,1)-(1,2) -> extraTurn!
      { row: 0, col: 3 }, // p1 bonus
      { row: 1, col: 4 }, // p2
      { row: 1, col: 3 }, // p1 -> 3rd square (0,2)-(1,3) -> targetScore=3 reached!
    ];

    for (const move of moves) {
      const cRes = applyMove(coreState, move);
      const sRes = engine.applyArenaMove(srvState, move);
      coreState = cRes.state;
      srvState = sRes.state;

      expect(sRes.newSquares.length).toBe(cRes.newSquares.length);
      expect(sRes.extraTurn).toBe(cRes.extraTurn);
      expect(srvState.activePlayer).toBe(coreState.activePlayer);
      expect(srvState.scores).toEqual(coreState.scores);
      expect(srvState.movesCount).toBe(coreState.movesCount);
      expect(srvState.isGameOver).toBe(coreState.endResult.isGameOver);
      expect(srvState.cells).toEqual(coreState.grid.cells);
    }

    expect(srvState.isGameOver).toBe(true);
    expect(srvState.endReason).toBe('targetScoreReached');
    expect(srvState.winner).toBe('player1');
  });

  it('matches game-core skipTurn and settlement payouts across tiers', async () => {
    const engine = await loadServerEngine();
    let coreState = createGame(
      buildArenaLevelConfig({
        stakeTier: 'discovery',
        gridSize: 5,
        turnSeconds: 10,
        targetScore: 0,
      }),
    );
    let srvState = engine.createArenaGameState(5, 10, 0);

    for (let i = 0; i < 4; i += 1) {
      coreState = skipTurn(coreState);
      srvState = engine.skipArenaTurn(srvState);
      expect(srvState.activePlayer).toBe(coreState.activePlayer);
      expect(srvState.movesCount).toBe(coreState.movesCount);
    }

    const coreSet = computeArenaSettlement({
      tierId: 'classic',
      winner: 'player2',
      scores: { player1: 2, player2: 5 },
      reason: 'gridFull',
    });
    const srvSet = engine.computeSettlement(
      'classic',
      'player2',
      { player1: 2, player2: 5 },
      'gridFull',
    );
    expect(srvSet).toEqual(coreSet);

    const drawCore = computeArenaSettlement({
      tierId: 'elite',
      winner: 'draw',
      scores: { player1: 4, player2: 4 },
      reason: 'noPotentialSquares',
    });
    const drawSrv = engine.computeSettlement(
      'elite',
      'draw',
      { player1: 4, player2: 4 },
      'noPotentialSquares',
    );
    expect(drawSrv).toEqual(drawCore);
  });
});
