import { describe, expect, it } from 'vitest';
import { parseLevelConfig } from '../../config/index.js';
import { validateLevel } from './levelValidator.js';

describe('Tutorial Step Validator Rules', () => {
  it('accepts valid tutorial step preList and allowedCells', () => {
    const cfg = parseLevelConfig({ nbRow: 4, nbCol: 4, only: true, totalPoint: 1 });
    const res = validateLevel(cfg, {
      tutorialSteps: [
        {
          id: 'step-1',
          preList: [
            { point: { row: 1, col: 1 }, player: 'player1' },
            { point: { row: 1, col: 2 }, player: 'player1' },
          ],
          allowedCells: [
            { row: 2, col: 1 },
            { row: 2, col: 2 },
          ],
        },
      ],
    });
    expect(res.valid).toBe(true);
  });

  it('rejects out-of-bounds or overlapping tutorial step points', () => {
    const cfg = parseLevelConfig({
      nbRow: 4,
      nbCol: 4,
      only: true,
      inactiveDots: [{ row: 0, col: 0 }],
    });
    const res = validateLevel(cfg, {
      tutorialSteps: [
        {
          id: 'bad-step',
          preList: [{ point: { row: 1, col: 1 }, player: 'player1' }],
          allowedCells: [
            { row: 1, col: 1 },
            { row: 0, col: 0 },
            { row: 4, col: 4 },
          ],
        },
      ],
    });
    expect(res.valid).toBe(false);
    expect(res.issues.filter((i) => i.rule === 'tutorialSteps').length).toBeGreaterThanOrEqual(3);
  });
});
