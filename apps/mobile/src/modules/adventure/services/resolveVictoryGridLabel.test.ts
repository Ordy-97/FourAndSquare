import { describe, expect, it } from 'vitest';
import {
  createGame,
  createTiltedSquare,
  createSquare,
  parseLevelConfig,
} from '@fourandsquare/game-core';
import type { AdventureLevel } from '../model/types.js';
import { resolveVictoryAnchorPoint, resolveVictoryGridLabel } from './resolveVictoryGridLabel.js';

function makeLevel(cfg: Record<string, unknown>, num = 10): AdventureLevel {
  return {
    id: `level-${num}`,
    number: num,
    chapterId: 'chapter-2',
    nameKey: `adventure.levels.${num}.name`,
    pacing: 'rise',
    showAids: false,
    consumesLife: true,
    adaptiveStart: 2,
    tutorial: [],
    config: parseLevelConfig({
      nbRow: 6,
      nbCol: 6,
      victoryCondition: 'targetScore',
      ...cfg,
    } as never),
  };
}

describe('resolveVictoryGridLabel & resolveVictoryAnchorPoint', () => {
  it('resolves distinct labels for every adventure objective archetype', () => {
    const baseState = createGame(parseLevelConfig({ nbRow: 6, nbCol: 6 }));
    const winState = { ...baseState, scores: { player1: 4, player2: 2 } };

    expect(
      resolveVictoryGridLabel(makeLevel({ shape: { shape: 'tilted', count: 1 } }), winState),
    ).toEqual({
      key: 'adventure.play.victoryGrid.shapeTilted',
    });
    expect(
      resolveVictoryGridLabel(makeLevel({ shape: { shape: 'size3', count: 1 } }), winState),
    ).toEqual({
      key: 'adventure.play.victoryGrid.shapeSize3',
    });
    expect(resolveVictoryGridLabel(makeLevel({ doubleSquare: { count: 1 } }), winState)).toEqual({
      key: 'adventure.play.victoryGrid.doubleSquare',
    });
    expect(resolveVictoryGridLabel(makeLevel({ capture: { goldCount: 2 } }), winState)).toEqual({
      key: 'adventure.play.victoryGrid.capture',
      params: { count: 2 },
    });
    expect(
      resolveVictoryGridLabel(makeLevel({ objective: { type: 'survive', turns: 5 } }), winState),
    ).toEqual({
      key: 'adventure.play.victoryGrid.survive',
      params: { turns: 5 },
    });
    expect(
      resolveVictoryGridLabel(
        makeLevel({ victoryCondition: 'noConcede', totalPoint: 0 }),
        winState,
      ),
    ).toEqual({ key: 'adventure.play.victoryGrid.noConcedeBlock' });
    expect(
      resolveVictoryGridLabel(
        makeLevel({ victoryCondition: 'noConcede', totalPoint: 2 }),
        winState,
      ),
    ).toEqual({ key: 'adventure.play.victoryGrid.noConcede' });
    expect(
      resolveVictoryGridLabel(makeLevel({ victoryCondition: 'maxSquares' }), winState),
    ).toEqual({ key: 'adventure.play.victoryGrid.maxSquares', params: { p1: 4, p2: 2 } });
    expect(
      resolveVictoryGridLabel(
        makeLevel({ mode: 'fat', victoryCondition: 'fat', totalPoint: 4 }),
        winState,
      ),
    ).toEqual({ key: 'adventure.play.victoryGrid.fat', params: { p1: 4, target: 4 } });
    expect(resolveVictoryGridLabel(makeLevel({ totalTime: 60, totalPoint: 2 }), winState)).toEqual({
      key: 'adventure.play.victoryGrid.sprint',
    });
    expect(resolveVictoryGridLabel(makeLevel({ totalPoint: 1 }), winState)).toEqual({
      key: 'adventure.play.victoryGrid.singleSquare',
    });
    expect(resolveVictoryGridLabel(makeLevel({ totalPoint: 3 }), winState)).toEqual({
      key: 'adventure.play.victoryGrid.targetSquares',
      params: { p1: 4, target: 3 },
    });
  });

  it('anchors at the centroid of player1 last completed square or board center fallback', () => {
    const sqState = createGame(parseLevelConfig({ nbRow: 6, nbCol: 6 }));
    const sq = createSquare({ row: 1, col: 2 }, 2, 'player1');
    expect(resolveVictoryAnchorPoint({ ...sqState, completedSquares: [sq] })).toEqual({
      row: 2,
      col: 3,
    });
    const tilted = createTiltedSquare({ row: 0, col: 2 }, 1, 1, 'player1');
    expect(resolveVictoryAnchorPoint({ ...sqState, completedSquares: [tilted] })).toEqual({
      row: 1,
      col: 2,
    });
    expect(resolveVictoryAnchorPoint(sqState)).toEqual({ row: 2.5, col: 2.5 });
  });
});
