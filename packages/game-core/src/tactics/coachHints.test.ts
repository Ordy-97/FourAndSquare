import { describe, expect, it } from 'vitest';
import { createGame } from '../turn/createGame.js';
import { applyMove } from '../turn/applyMove.js';
import { parseLevelConfig } from '../config/levelConfig.js';
import {
  findBigClosableSquare,
  findComboOpportunity,
  findMissedClosableSquare,
  findNestedClosableSquare,
  findOpponentThreats,
  isSquareStrictlyInside,
} from './coachHints.js';
import { createSquare } from '../squares/squareUtils.js';

describe('coachHints tactical detectors', () => {
  it('detects nested closable square strictly inside a completed 3x3 square', () => {
    const cfg = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: false,
      preList: [
        { point: { row: 0, col: 0 }, player: 'player2' },
        { point: { row: 0, col: 3 }, player: 'player2' },
        { point: { row: 3, col: 0 }, player: 'player2' },
        { point: { row: 1, col: 1 }, player: 'player1' },
        { point: { row: 1, col: 2 }, player: 'player1' },
        { point: { row: 2, col: 1 }, player: 'player1' },
      ],
    });
    const afterAi = applyMove(
      { ...createGame(cfg), activePlayer: 'player2' },
      { row: 3, col: 3 },
    ).state;
    const nested = findNestedClosableSquare(afterAi, 'player1');
    expect(nested?.point).toEqual({ row: 2, col: 2 });
    expect(nested?.size).toBe(1);

    const outer = createSquare({ row: 0, col: 0 }, 3, 'player2');
    expect(isSquareStrictlyInside({ corners: outer.corners, size: 3 }, outer)).toBe(false);
  });

  it('flags missed nested square preferentially and ignores closing moves', () => {
    const cfg = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: false,
      preList: [
        { point: { row: 0, col: 0 }, player: 'player2' },
        { point: { row: 0, col: 3 }, player: 'player2' },
        { point: { row: 3, col: 0 }, player: 'player2' },
        { point: { row: 1, col: 1 }, player: 'player1' },
        { point: { row: 1, col: 2 }, player: 'player1' },
        { point: { row: 2, col: 1 }, player: 'player1' },
      ],
    });
    const stateBefore = applyMove(
      { ...createGame(cfg), activePlayer: 'player2' },
      { row: 3, col: 3 },
    ).state;

    const missed = findMissedClosableSquare(stateBefore, { row: 4, col: 4 }, 'player1');
    expect(missed).toMatchObject({ point: { row: 2, col: 2 }, isNested: true, size: 1 });

    expect(findMissedClosableSquare(stateBefore, { row: 2, col: 2 }, 'player1')).toBeNull();
  });

  it('finds combo opportunity when closing one square enables another', () => {
    const cfg = parseLevelConfig({
      nbRow: 4,
      nbCol: 4,
      only: true,
      preList: [
        { point: { row: 0, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 1 }, player: 'player1' },
        { point: { row: 1, col: 0 }, player: 'player1' },
        { point: { row: 1, col: 2 }, player: 'player1' },
        { point: { row: 2, col: 1 }, player: 'player1' },
      ],
    });
    const state = createGame(cfg);
    expect(findComboOpportunity(state, 'player1')).toEqual({ row: 1, col: 1 });
    expect(
      findComboOpportunity(
        createGame(parseLevelConfig({ nbRow: 4, nbCol: 4, only: true })),
        'player1',
      ),
    ).toBeNull();
  });

  it('detects a closable square of size >= 2 and returns null when only 1x1 exists', () => {
    const bigCfg = parseLevelConfig({
      nbRow: 5,
      nbCol: 5,
      only: true,
      preList: [
        { point: { row: 2, col: 1 }, player: 'player1' },
        { point: { row: 2, col: 3 }, player: 'player1' },
        { point: { row: 4, col: 1 }, player: 'player1' },
      ],
    });
    expect(findBigClosableSquare(createGame(bigCfg), 'player1')).toMatchObject({
      point: { row: 4, col: 3 },
      size: 2,
    });

    const smallCfg = parseLevelConfig({
      nbRow: 4,
      nbCol: 4,
      only: true,
      preList: [
        { point: { row: 0, col: 0 }, player: 'player1' },
        { point: { row: 0, col: 1 }, player: 'player1' },
        { point: { row: 1, col: 0 }, player: 'player1' },
      ],
    });
    expect(findBigClosableSquare(createGame(smallCfg), 'player1')).toBeNull();
  });

  it('finds deduplicated opponent threat points where opponent has 3 of 4 corners', () => {
    const cfg = parseLevelConfig({
      nbRow: 4,
      nbCol: 4,
      only: false,
      preList: [
        { point: { row: 0, col: 0 }, player: 'player2' },
        { point: { row: 0, col: 1 }, player: 'player2' },
        { point: { row: 1, col: 0 }, player: 'player2' },
        { point: { row: 2, col: 0 }, player: 'player2' },
        { point: { row: 2, col: 1 }, player: 'player2' },
      ],
    });
    const threats = findOpponentThreats(createGame(cfg), 'player2');
    expect(threats).toHaveLength(1);
    expect(threats[0]).toEqual({ row: 1, col: 1 });
  });
});
