// @vitest-environment happy-dom
import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as boardModule from '../../board/index.js';
import type { AdventureLevel } from '../model/types.js';
import { useActiveGameBoard } from './useActiveGameBoard.js';

describe('useActiveGameBoard hook', () => {
  it('passes iaLevel and aiStyle from level.config to useGameSession', () => {
    const useGameSessionSpy = vi.spyOn(boardModule, 'useGameSession');

    const mockLevel = {
      id: 'level-8',
      number: 8,
      chapterId: 'chapter-2',
      nameKey: 'adventure.levels.8.name',
      pacing: 'rise',
      showAids: false,
      consumesLife: true,
      tutorial: [],
      config: {
        nbRow: 7,
        nbCol: 7,
        only: false,
        iaLevel: 4,
        aiStyle: 'blocker',
        totalPoint: 3,
        victoryCondition: 'targetScore',
        mode: 'normal',
        preList: [],
      },
    } as unknown as AdventureLevel;

    renderHook(() =>
      useActiveGameBoard({
        level: mockLevel,
        attemptCount: 1,
        defenseMalus: 0,
        onGameOver: vi.fn(),
      }),
    );

    expect(useGameSessionSpy).toHaveBeenCalledWith(
      mockLevel.config,
      expect.objectContaining({
        vsAi: true,
        aiLevel: 4,
        aiStyle: 'blocker',
      }),
    );

    useGameSessionSpy.mockRestore();
  });
});
