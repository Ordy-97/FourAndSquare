// @vitest-environment happy-dom
import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { createGame } from '@fourandsquare/game-core';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { setTourStoragePort } from '../../../shared/tour/index.js';
import { adventureLevelSchema } from '../model/schema.js';
import type { AdventureLevel } from '../model/types.js';
import { useAdventureTour } from './useAdventureTour.js';

const mockLevel1: AdventureLevel = adventureLevelSchema.parse({
  id: 'level-1',
  number: 1,
  chapterId: 'chapter-1',
  nameKey: 'adventure.levels.1.name',
  pacing: 'rest',
  showAids: true,
  consumesLife: false,
  config: {
    nbRow: 4,
    nbCol: 4,
    only: true,
    totalPoint: 1,
    victoryCondition: 'targetScore',
    mode: 'normal',
    stars: { metric: 'moves', two: 6, three: 4 },
  },
});

const mockLevel2: AdventureLevel = adventureLevelSchema.parse({
  ...mockLevel1,
  id: 'level-2',
  number: 2,
});

describe('useAdventureTour', () => {
  beforeEach(() => {
    setTourStoragePort(createMemoryStorage());
    document.body.innerHTML = '';
  });

  it('does nothing for levels other than level 1', () => {
    const gameState = createGame(mockLevel2.config);
    const { result } = renderHook(() =>
      useAdventureTour({
        level: mockLevel2,
        gameState,
        hintPoint: null,
        isEntranceAnimating: false,
      }),
    );
    expect(result.current.isTourActive).toBe(false);
  });

  it('keeps level1 tour auto-trigger disabled while preserving manual startTour', async () => {
    const gameState = createGame(mockLevel1.config);
    const { result } = renderHook(() =>
      useAdventureTour({
        level: mockLevel1,
        gameState,
        hintPoint: null,
        isEntranceAnimating: false,
      }),
    );
    await new Promise((r) => setTimeout(r, 500));
    expect(result.current.isTourActive).toBe(false);
    expect(typeof result.current.startTour).toBe('function');
  });
});
