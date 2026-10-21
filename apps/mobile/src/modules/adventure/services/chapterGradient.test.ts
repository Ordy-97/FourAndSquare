import { describe, expect, it } from 'vitest';
import {
  buildChapterGradient,
  buildChapterGradientStops,
  getChapterColorVar,
} from './chapterGradient.js';

describe('buildChapterGradient', () => {
  it('returns a fallback transparent gradient for empty chapters', () => {
    const gradient = buildChapterGradient([], []);
    expect(gradient).toBe('linear-gradient(180deg, transparent 0px, transparent 100%)');
    expect(buildChapterGradientStops([], [])).toEqual([]);
  });

  it('builds a continuous solid gradient for a single chapter', () => {
    const chapters = [{ colorKey: 'chapter-1' }];
    const bandHeights = [500];

    const stops = buildChapterGradientStops(chapters, bandHeights);
    expect(stops).toEqual([
      { color: getChapterColorVar('chapter-1'), positionPx: 0 },
      { color: getChapterColorVar('chapter-1'), positionPx: 500 },
    ]);

    const gradient = buildChapterGradient(chapters, bandHeights);
    expect(gradient).toBe(
      'linear-gradient(180deg, var(--mui-palette-chapters-chapter-1-bg) 0px, var(--mui-palette-chapters-chapter-1-bg) 500px)',
    );
  });

  it('builds a smooth 120px transition for two chapters', () => {
    const chapters = [{ colorKey: 'chapter-1' }, { colorKey: 'chapter-2' }];
    const bandHeights = [600, 600];

    const stops = buildChapterGradientStops(chapters, bandHeights, 120);
    // Boundary at 600px. Half transition is 60px.
    // Chapter 1 holds up to 600 - 60 = 540px.
    // Chapter 2 begins at 600 + 60 = 660px, ends at 1200px.
    expect(stops).toEqual([
      { color: getChapterColorVar('chapter-1'), positionPx: 0 },
      { color: getChapterColorVar('chapter-1'), positionPx: 540 },
      { color: getChapterColorVar('chapter-2'), positionPx: 660 },
      { color: getChapterColorVar('chapter-2'), positionPx: 1200 },
    ]);

    const gradient = buildChapterGradient(chapters, bandHeights, 120);
    expect(gradient).toContain('var(--mui-palette-chapters-chapter-1-bg) 0px');
    expect(gradient).toContain('var(--mui-palette-chapters-chapter-1-bg) 540px');
    expect(gradient).toContain('var(--mui-palette-chapters-chapter-2-bg) 660px');
    expect(gradient).toContain('var(--mui-palette-chapters-chapter-2-bg) 1200px');
  });

  it('builds two 120px transitions for three chapters', () => {
    const chapters = [
      { colorKey: 'chapter-1' },
      { colorKey: 'chapter-2' },
      { colorKey: 'chapter-3' },
    ];
    const bandHeights = [400, 500, 450];

    // Boundary 1: 400px -> stops at 400 - 60 = 340px, 400 + 60 = 460px
    // Boundary 2: 400 + 500 = 900px -> stops at 900 - 60 = 840px, 900 + 60 = 960px
    // Total: 400 + 500 + 450 = 1350px
    const stops = buildChapterGradientStops(chapters, bandHeights, 120);
    expect(stops).toEqual([
      { color: getChapterColorVar('chapter-1'), positionPx: 0 },
      { color: getChapterColorVar('chapter-1'), positionPx: 340 },
      { color: getChapterColorVar('chapter-2'), positionPx: 460 },
      { color: getChapterColorVar('chapter-2'), positionPx: 840 },
      { color: getChapterColorVar('chapter-3'), positionPx: 960 },
      { color: getChapterColorVar('chapter-3'), positionPx: 1350 },
    ]);

    const gradient = buildChapterGradient(chapters, bandHeights, 120);
    expect(gradient.startsWith('linear-gradient(180deg,')).toBe(true);
    expect(gradient).toContain('var(--mui-palette-chapters-chapter-3-bg) 1350px');
  });
});
