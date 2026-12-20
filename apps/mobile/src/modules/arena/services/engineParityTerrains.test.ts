import { describe, expect, it } from 'vitest';
import {
  applyMove,
  buildArenaLevelConfig,
  createGame,
  type ArenaEndReason,
  type CellState,
  type PlayerId,
  type Point,
  type Square,
} from '@fourandsquare/game-core';

interface ServerArenaState {
  readonly cells: readonly (readonly CellState[])[];
  readonly activePlayer: PlayerId;
  readonly scores: Readonly<Record<PlayerId, number>>;
}

interface ServerEngineModule {
  createArenaGameState(
    gridSize: number,
    turnSeconds: number,
    targetScore: number,
    terrainOpts?: {
      readonly gridRows?: number;
      readonly gridCols?: number;
      readonly squareSizes?: { readonly min?: number; readonly max?: number };
    },
  ): ServerArenaState;
  applyArenaMove(
    state: ServerArenaState,
    move: Point,
  ): {
    state: ServerArenaState;
    newSquares: readonly Square[];
    extraTurn: boolean;
    endReason?: ArenaEndReason;
  };
}

async function loadServerEngine(): Promise<ServerEngineModule> {
  const mods = import.meta.glob('../../../../../../supabase/functions/arena-api/engine.ts');
  const loader = Object.values(mods)[0];
  if (!loader) throw new Error('Server engine module not found');
  return (await loader()) as ServerEngineModule;
}

describe('Lot 5 — Server arena-api engine parity on new terrains', () => {
  it('matches game-core on Géant (9x9 2x2 max) ignoring 3x3 and on Custom 10x6 rectangular', async () => {
    const engine = await loadServerEngine();
    let coreGeant = createGame(
      buildArenaLevelConfig({
        stakeTier: 'friendly',
        gridSize: 9,
        gridRows: 9,
        gridCols: 9,
        squareSizes: { max: 2 },
        turnSeconds: 15,
        targetScore: 0,
      }),
    );
    let srvGeant = engine.createArenaGameState(9, 15, 0, {
      gridRows: 9,
      gridCols: 9,
      squareSizes: { max: 2 },
    });
    const moves: readonly Point[] = [
      // 3x3 square for player1 -> uncounted (0 points) on max: 2
      { row: 0, col: 0 },
      { row: 8, col: 8 },
      { row: 0, col: 3 },
      { row: 8, col: 6 },
      { row: 3, col: 0 },
      { row: 7, col: 7 },
      { row: 3, col: 3 },
      { row: 6, col: 8 },
      // 1x1 square for player1 -> counted (1 point) on max: 2
      { row: 0, col: 1 },
      { row: 6, col: 5 },
      { row: 1, col: 0 },
      { row: 5, col: 8 },
      { row: 1, col: 1 },
    ];
    for (const move of moves) {
      const c = applyMove(coreGeant, move);
      const s = engine.applyArenaMove(srvGeant, move);
      coreGeant = c.state;
      srvGeant = s.state;
      expect(s.extraTurn).toBe(c.extraTurn);
      expect(srvGeant.scores).toEqual(coreGeant.scores);
      expect(srvGeant.activePlayer).toBe(coreGeant.activePlayer);
    }
    expect(srvGeant.scores.player1).toBe(1);

    const coreRect = createGame(
      buildArenaLevelConfig({
        stakeTier: 'friendly',
        gridSize: 6,
        gridRows: 10,
        gridCols: 6,
        turnSeconds: 15,
        targetScore: 3,
      }),
    );
    const srvRect = engine.createArenaGameState(6, 15, 3, { gridRows: 10, gridCols: 6 });
    expect(srvRect.cells).toHaveLength(10);
    expect(srvRect.cells[0]).toHaveLength(6);
    const cRect = applyMove(coreRect, { row: 9, col: 5 });
    const sRect = engine.applyArenaMove(srvRect, { row: 9, col: 5 });
    expect(sRect.state.cells).toEqual(cRect.state.grid.cells);
  });

  it('rejects forged terrains in server parseValidatedTerrain', async () => {
    const mods = import.meta.glob('../../../../../../supabase/functions/arena-api/terrains.ts');
    const loader = Object.values(mods)[0];
    if (!loader) throw new Error('Server terrains module not found');
    const srv = (await loader()) as {
      parseValidatedTerrain: (body: Record<string, unknown>, tier: string) => unknown;
    };
    expect(() => srv.parseValidatedTerrain({ terrainId: 'hacked' }, 'friendly')).toThrow();
    expect(() =>
      srv.parseValidatedTerrain({ terrainId: 'custom', gridRows: 7, gridCols: 7 }, 'classic'),
    ).toThrow();
    expect(() =>
      srv.parseValidatedTerrain({ terrainId: 'custom', gridRows: 4, gridCols: 8 }, 'friendly'),
    ).toThrow();
  });
});
