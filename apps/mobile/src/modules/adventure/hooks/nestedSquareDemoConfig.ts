import {
  createGame,
  createSquareCorners,
  parseLevelConfig,
  type GameState,
  type Point,
} from '@fourandsquare/game-core';

export const NESTED_DEMO_TARGET_POINT: Point = { row: 2, col: 2 };
export const NESTED_DEMO_AI_POINT: Point = { row: 3, col: 3 };
export const NESTED_DEMO_INNER_CORNERS = createSquareCorners({ row: 1, col: 1 }, 1);
export const NESTED_DEMO_PULSING_TARGETS = [NESTED_DEMO_TARGET_POINT] as const;

const DEMO_CONFIG = parseLevelConfig({
  nbRow: 5,
  nbCol: 5,
  only: false,
  iaLevel: 3,
  totalPoint: 2,
  victoryCondition: 'targetScore',
  preList: [
    { point: { row: 0, col: 0 }, player: 'player2' },
    { point: { row: 0, col: 3 }, player: 'player2' },
    { point: { row: 3, col: 0 }, player: 'player2' },
    { point: { row: 1, col: 1 }, player: 'player1' },
    { point: { row: 1, col: 2 }, player: 'player1' },
    { point: { row: 2, col: 1 }, player: 'player1' },
  ],
});

export function createInitialNestedDemoState(): GameState {
  return { ...createGame(DEMO_CONFIG), activePlayer: 'player2' };
}
