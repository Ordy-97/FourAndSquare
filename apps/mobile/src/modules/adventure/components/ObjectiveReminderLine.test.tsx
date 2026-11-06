import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { createGame } from '@fourandsquare/game-core';
import { theme } from '../../../app/theme/index.js';
import { i18n } from '../../../shared/i18n/index.js';
import { adventureLevelSchema } from '../model/schema.js';
import { ObjectiveReminderLine } from './ObjectiveReminderLine.js';

const BASE_CONFIG = { nbRow: 4, nbCol: 4, mode: 'normal' as const };

const mockLevel6 = adventureLevelSchema.parse({
  id: 'level-6',
  number: 6,
  chapterId: 'chapter-1',
  nameKey: 'adventure.levels.6.name',
  showAids: false,
  config: { ...BASE_CONFIG, only: false, totalPoint: 3, victoryCondition: 'maxSquares' },
});

const mockLevel3 = adventureLevelSchema.parse({
  id: 'level-3',
  number: 3,
  chapterId: 'chapter-1',
  nameKey: 'adventure.levels.3.name',
  showAids: false,
  config: { ...BASE_CONFIG, only: true, totalPoint: 3, coups: 8, victoryCondition: 'targetScore' },
});

const mockTimedLevel = adventureLevelSchema.parse({
  id: 'level-sprint',
  number: 7,
  chapterId: 'chapter-1',
  nameKey: 'adventure.levels.7.name',
  showAids: false,
  config: {
    ...BASE_CONFIG,
    only: false,
    totalPoint: 3,
    totalTime: 30,
    victoryCondition: 'targetScore',
  },
});

describe('ObjectiveReminderLine component', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders live moves remaining for turn-limited levels', () => {
    const state = { ...createGame(mockLevel3.config), movesCount: 2 };
    render(
      <ThemeProvider theme={theme}>
        <ObjectiveReminderLine level={mockLevel3} gameState={state} isGameOver={false} />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('objective-reminder-line')).toBeTruthy();
    expect(screen.getByText(/6 coups restants/i)).toBeTruthy();
  });

  it('translates moves remaining and squares in English when language is en', async () => {
    await act(async () => {
      await i18n.changeLanguage('en');
    });
    try {
      const state = { ...createGame(mockLevel3.config), movesCount: 2 };
      render(
        <ThemeProvider theme={theme}>
          <ObjectiveReminderLine level={mockLevel3} gameState={state} isGameOver={false} />
        </ThemeProvider>,
      );
      expect(screen.getByTestId('objective-reminder-line')).toBeTruthy();
      expect(screen.getByText(/6 moves remaining/i)).toBeTruthy();
      expect(screen.getByText(/squares/i)).toBeTruthy();
    } finally {
      await act(async () => {
        await i18n.changeLanguage('fr');
      });
    }
  });

  it('renders timer countdown and updates dynamically', () => {
    const state = createGame(mockTimedLevel.config);
    render(
      <ThemeProvider theme={theme}>
        <ObjectiveReminderLine level={mockTimedLevel} gameState={state} isGameOver={false} />
      </ThemeProvider>,
    );
    expect(screen.getByText(/30 s/i)).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText(/29 s/i)).toBeTruthy();
  });

  it('opens read-only objective dialog on tap', () => {
    const state = createGame(mockLevel6.config);
    render(
      <ThemeProvider theme={theme}>
        <ObjectiveReminderLine level={mockLevel6} gameState={state} isGameOver={false} />
      </ThemeProvider>,
    );
    const line = screen.getByTestId('objective-reminder-line');
    expect(line.getAttribute('data-tour')).toBe('step-1');
    fireEvent.click(line);
    expect(screen.getByTestId('objective-dialog')).toBeTruthy();
    expect(screen.getByTestId('close-readonly-dialog-button')).toBeTruthy();
    expect(screen.queryByTestId('start-level-button')).toBeNull();
  });

  it('respects visibility rules with level number and tutorial activity', () => {
    const s3 = createGame(mockLevel3.config);
    const s6 = createGame(mockLevel6.config);
    const { rerender } = render(
      <ThemeProvider theme={theme}>
        <ObjectiveReminderLine
          level={mockLevel3}
          gameState={s3}
          isGameOver={false}
          isTutorialActive
        />
      </ThemeProvider>,
    );
    expect(screen.queryByTestId('objective-reminder-line')).toBeNull();

    rerender(
      <ThemeProvider theme={theme}>
        <ObjectiveReminderLine
          level={mockLevel3}
          gameState={s3}
          isGameOver={false}
          isTutorialActive={false}
        />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('objective-reminder-line')).toBeTruthy();

    rerender(
      <ThemeProvider theme={theme}>
        <ObjectiveReminderLine
          level={mockLevel6}
          gameState={s6}
          isGameOver={false}
          isTutorialActive
        />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('objective-reminder-line')).toBeTruthy();
  });
});
