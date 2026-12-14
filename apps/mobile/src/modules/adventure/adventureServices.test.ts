// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { computeNodePositions } from './services/nodePositions.js';
import { describeObjective } from './services/objective.js';
import { LocalLevelRepository, validateChapterJson } from './services/levelRepository.js';

describe('Adventure Services - Repository & Node Positions', () => {
  it('loads and caches default chapters', async () => {
    const repo = new LocalLevelRepository();
    const chapters = await repo.getChapters();
    expect(chapters.length).toBeGreaterThanOrEqual(4);
    expect(chapters[0]?.id).toBe('chapter-1');
    expect(chapters[0]?.levels).toHaveLength(6);
    expect(chapters[1]?.id).toBe('chapter-2');
    expect(chapters[1]?.levels).toHaveLength(6);
    expect(chapters[2]?.id).toBe('chapter-3');
    expect(chapters[2]?.levels).toHaveLength(10);
    expect(chapters[3]?.id).toBe('chapter-4');
    expect(chapters[3]?.levels).toHaveLength(10);

    const level4 = await repo.getLevel('level-4');
    expect(level4?.config.pointToHit).toEqual({ row: 1, col: 1 });
  });

  it('rejects invalid chapter JSON with a clear error message', () => {
    const invalidChapter = {
      id: 'bad-chapter',
      number: 1,
      // missing titleKey and colorKey
      levels: [],
    };
    expect(() => validateChapterJson(invalidChapter)).toThrow(/Invalid chapter JSON/);
  });

  it('computeNodePositions generates deterministic vertical coordinates', () => {
    expect(computeNodePositions(0)).toEqual([]);
    const positions = computeNodePositions(6, 80, 25);
    expect(positions).toHaveLength(6);
    for (let i = 0; i < 6; i += 1) {
      const pos = positions[i];
      if (!pos) throw new Error('Expected position');
      expect(pos.levelIndex).toBe(i);
      expect(pos.yOffsetPx).toBe(i * 80);
      expect(pos.xPercent).toBeGreaterThanOrEqual(25);
      expect(pos.xPercent).toBeLessThanOrEqual(75);
    }
  });

  it('describeObjective classifies every game archetype', async () => {
    const repo = new LocalLevelRepository();
    const lvl1 = await repo.getLevel('level-1');
    const lvl2 = await repo.getLevel('level-2');
    const lvl4 = await repo.getLevel('level-4');
    const lvl6 = await repo.getLevel('level-6');
    const lvl9 = await repo.getLevel('level-9');
    const lvl11 = await repo.getLevel('level-11');

    if (!lvl1 || !lvl2 || !lvl4 || !lvl6 || !lvl9 || !lvl11) {
      throw new Error('Levels not loaded');
    }

    expect(describeObjective(lvl1.config).archetype).toBe('solo');
    expect(describeObjective(lvl2.config).archetype).toBe('duel');
    expect(describeObjective(lvl4.config).archetype).toBe('puzzle');
    expect(describeObjective(lvl6.config).archetype).toBe('constraints');
    expect(describeObjective(lvl9.config).archetype).toBe('sprint');
    expect(describeObjective(lvl11.config).archetype).toBe('precision');
  });
});
