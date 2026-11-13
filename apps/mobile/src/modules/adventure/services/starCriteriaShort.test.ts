import { describe, it, expect } from 'vitest';
import type { TFunction } from 'i18next';
import { describeStarCriterionShort } from './starCriteriaShort.js';
import { adventureLevelSchema } from '../model/schema.js';
import type { AdventureLevel } from '../model/types.js';

function mockLevel(stars?: AdventureLevel['config']['stars']): AdventureLevel {
  return adventureLevelSchema.parse({
    id: 'test-lvl-1',
    number: 1,
    chapterId: 'chapter-1',
    nameKey: 'adventure.levels.1.name',
    consumesLife: true,
    showAids: false,
    config: {
      nbRow: 4,
      nbCol: 4,
      only: true,
      totalPoint: 1,
      totalTime: 0,
      coups: 8,
      victoryCondition: 'targetScore',
      mode: 'normal',
      stars,
    },
  });
}

describe('describeStarCriterionShort', () => {
  const fakeT = ((key: string, fallback?: string | Record<string, unknown>) =>
    typeof fallback === 'string' ? fallback : key) as unknown as TFunction;

  it('returns victory for star 1', () => {
    const level = mockLevel();
    expect(describeStarCriterionShort(level, 1, fakeT)).toBe('Victoire');
  });

  it('formats moves metric correctly', () => {
    const level = mockLevel({ metric: 'moves', two: 8, three: 6 });
    expect(describeStarCriterionShort(level, 2, fakeT)).toBe('≤ 8 coups');
    expect(describeStarCriterionShort(level, 3, fakeT)).toBe('≤ 6 coups');
  });

  it('formats seconds metric correctly', () => {
    const level = mockLevel({ metric: 'seconds', two: 30, three: 20 });
    expect(describeStarCriterionShort(level, 2, fakeT)).toBe('≤ 30 s');
    expect(describeStarCriterionShort(level, 3, fakeT)).toBe('≤ 20 s');
  });

  it('formats margin metric correctly', () => {
    const level = mockLevel({ metric: 'margin', two: 2, three: 4 });
    expect(describeStarCriterionShort(level, 2, fakeT)).toBe('≥ +2');
    expect(describeStarCriterionShort(level, 3, fakeT)).toBe('≥ +4');
  });

  it('handles missing stars config', () => {
    const level = mockLevel(undefined);
    expect(describeStarCriterionShort(level, 2, fakeT)).toBe('Avancé');
    expect(describeStarCriterionShort(level, 3, fakeT)).toBe('Parfait');
  });
});
