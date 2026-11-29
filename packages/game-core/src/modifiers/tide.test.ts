import { describe, expect, it } from 'vitest';
import { parseLevelConfig } from '../config/index.js';
import { createGrid, getCell } from '../grid/index.js';
import {
  computeTideStatus,
  extinguishCrown,
  getCrownDots,
  getMaxTideLevel,
  getTideModifier,
  isDotSubmerged,
} from './tide.js';

describe('tide modifier pure functions', () => {
  it('identifies tide modifier from level config', () => {
    const configWithTide = parseLevelConfig({
      nbRow: 7,
      nbCol: 7,
      modifiers: [{ type: 'tide', everyTurns: 6, warnTurns: 1 }],
    });
    const configWithoutTide = parseLevelConfig({ nbRow: 7, nbCol: 7 });

    expect(getTideModifier(configWithTide)).toEqual({
      type: 'tide',
      everyTurns: 6,
      warnTurns: 1,
      startsAtTurn: 1,
    });
    expect(getTideModifier(configWithoutTide)).toBeNull();
  });

  it('computes max tide levels ensuring remaining grid >= 3x3', () => {
    expect(getMaxTideLevel(6, 6)).toBe(1); // 6 - 2(1) = 4 >= 3; next is 2 < 3
    expect(getMaxTideLevel(7, 7)).toBe(2); // 7 - 2(1) = 5; 7 - 2(2) = 3 >= 3
    expect(getMaxTideLevel(8, 8)).toBe(2); // 8 - 2(2) = 4 >= 3
    expect(getMaxTideLevel(9, 9)).toBe(3); // 9 - 2(3) = 3 >= 3
    expect(getMaxTideLevel(5, 5)).toBe(1); // 5 - 2(1) = 3 >= 3
    expect(getMaxTideLevel(4, 4)).toBe(0); // 4 - 2(1) = 2 < 3
  });

  it('computes crown dots accurately for a given depth', () => {
    const depth0 = getCrownDots(5, 5, 0);
    expect(depth0).toHaveLength(16); // 5*4 - 4 corners = 16
    expect(depth0.some((p) => p.row === 0 && p.col === 0)).toBe(true);
    expect(depth0.some((p) => p.row === 4 && p.col === 4)).toBe(true);
    expect(depth0.some((p) => p.row === 2 && p.col === 2)).toBe(false);

    const depth1 = getCrownDots(5, 5, 1);
    expect(depth1).toHaveLength(8); // 3*3 inner grid outer perimeter: 3*4 - 4 = 8
    expect(depth1.every((p) => p.row >= 1 && p.row <= 3 && p.col >= 1 && p.col <= 3)).toBe(true);

    const invalidDepth = getCrownDots(5, 5, 3);
    expect(invalidDepth).toEqual([]);
  });

  it('computes tide status and warnings correctly', () => {
    const config = parseLevelConfig({
      nbRow: 7,
      nbCol: 7,
      modifiers: [{ type: 'tide', everyTurns: 6, warnTurns: 1 }],
    });

    // Turn 0: 6 turns until next, not warning
    const status0 = computeTideStatus(config, 0, 0);
    expect(status0).not.toBeNull();
    expect(status0?.turnsUntilNext).toBe(6);
    expect(status0?.isWarning).toBe(false);
    expect(status0?.warningDots).toHaveLength(0);

    // Turn 5: 1 turn until next (target 6) -> warning active on depth 0
    const status5 = computeTideStatus(config, 5, 0);
    expect(status5?.turnsUntilNext).toBe(1);
    expect(status5?.isWarning).toBe(true);
    expect(status5?.warningDots.length).toBeGreaterThan(0);

    // Turn 12, tideLevel 2 (max reached for 7x7):
    const statusMax = computeTideStatus(config, 12, 2);
    expect(statusMax?.isMaxReached).toBe(true);
    expect(statusMax?.turnsUntilNext).toBeNull();
    expect(statusMax?.isWarning).toBe(false);
  });

  it('extinguishes crown cells and tracks submerged player dots', () => {
    const preList = [
      { point: { row: 0, col: 1 }, player: 'player1' as const },
      { point: { row: 0, col: 2 }, player: 'player2' as const },
      { point: { row: 2, col: 2 }, player: 'player1' as const },
    ];
    const grid = createGrid(5, 5, [], preList);
    const crown = getCrownDots(5, 5, 0);
    const result = extinguishCrown(grid, crown);

    // Outer cells are now inactive
    expect(getCell(result.nextGrid, { row: 0, col: 0 })).toBe('inactive');
    expect(getCell(result.nextGrid, { row: 0, col: 1 })).toBe('inactive');
    expect(getCell(result.nextGrid, { row: 0, col: 2 })).toBe('inactive');

    // Inner cell was untouched
    expect(getCell(result.nextGrid, { row: 2, col: 2 })).toBe('player1');

    // Submerged players recorded
    expect(result.newSubmergedPlayers).toHaveLength(2);
    expect(result.newSubmergedPlayers).toContainEqual({
      point: { row: 0, col: 1 },
      originalOwner: 'player1',
    });
    expect(result.newSubmergedPlayers).toContainEqual({
      point: { row: 0, col: 2 },
      originalOwner: 'player2',
    });
  });

  it('checks if a dot is submerged', () => {
    const submerged = [
      { row: 0, col: 0 },
      { row: 0, col: 1 },
    ];
    expect(isDotSubmerged({ row: 0, col: 0 }, submerged)).toBe(true);
    expect(isDotSubmerged({ row: 1, col: 1 }, submerged)).toBe(false);
    expect(isDotSubmerged({ row: 1, col: 1 }, [])).toBe(false);
    expect(isDotSubmerged({ row: 1, col: 1 })).toBe(false);
  });
});
