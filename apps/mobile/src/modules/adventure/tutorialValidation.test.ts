import { describe, expect, it } from 'vitest';
import chapter1Data from './data/chapter-1.json';
import { adventureLevelSchema } from './model/schema.js';

describe('Guided Tutorial Schema & Bounds Validation', () => {
  it('validates Level 1 guided stages and Level 2 opponentIntroKey', () => {
    const lvl1 = adventureLevelSchema.parse(chapter1Data.levels[0]);
    expect(lvl1.tutorial).toHaveLength(3);
    expect(lvl1.tutorial[0]?.preList).toHaveLength(3);
    expect(lvl1.tutorial[0]?.allowedCells).toHaveLength(1);
    expect(lvl1.tutorial[1]?.preList).toHaveLength(2);
    expect(lvl1.tutorial[1]?.allowedCells).toHaveLength(2);

    const lvl2 = adventureLevelSchema.parse(chapter1Data.levels[1]);
    expect(lvl2.opponentIntroKey).toBe('opponent-intro-level-2');
  });

  it('rejects overlapping or out-of-bounds allowedCells in tutorial steps', () => {
    const badStep = {
      id: 'lvl-bad-step',
      number: 1,
      chapterId: 'chapter-1',
      nameKey: 'adventure.levels.1.name',
      tutorial: [
        {
          id: 'step-bad',
          intent: 'complete',
          bubbleKey: 'adventure.tutorial.level1',
          completeWhen: 'squareFormed',
          preList: [{ point: { row: 1, col: 1 }, player: 'player1' }],
          allowedCells: [{ row: 1, col: 1 }],
        },
      ],
      config: { nbRow: 4, nbCol: 4, only: true },
    };
    expect(() => adventureLevelSchema.parse(badStep)).toThrow();
  });
});
