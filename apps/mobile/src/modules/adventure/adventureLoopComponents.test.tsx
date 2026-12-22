import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../app/theme/index.js';
import '../../shared/i18n/index.js';
import { ResultDialog } from './components/ResultDialog.js';

describe('Adventure ResultDialog Component', () => {
  it('ResultDialog: renders victory with rewards, stars, and action buttons', () => {
    const onContinue = vi.fn();
    const onReplay = vi.fn();
    const onNextLevel = vi.fn();

    render(
      <ThemeProvider theme={theme}>
        <ResultDialog
          open
          isVictory
          starsEarned={3}
          xpGained={30}
          coinsGained={100}
          consumesLife
          hasNextLevel
          onContinue={onContinue}
          onReplay={onReplay}
          onNextLevel={onNextLevel}
        />
      </ThemeProvider>,
    );

    expect(screen.getByText(/Victoire/i)).toBeTruthy();
    expect(screen.getByTestId('result-xp-chip').textContent).toMatch(/\+30\s*XP/i);
    expect(screen.getByTestId('result-coins-pill').textContent).toMatch(/pièces/i);

    const nextBtn = screen.getByTestId('result-next-level-button');
    fireEvent.click(nextBtn);
    expect(onNextLevel).toHaveBeenCalledTimes(1);

    const replayBtn = screen.getByTestId('result-replay-button');
    fireEvent.click(replayBtn);
    expect(onReplay).toHaveBeenCalledTimes(1);

    const closeBtn = screen.getByTestId('result-close-button');
    fireEvent.click(closeBtn);
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it('ResultDialog: renders standard defeat with reason and -1 vie badge', () => {
    render(
      <ThemeProvider theme={theme}>
        <ResultDialog
          open
          isVictory={false}
          starsEarned={0}
          xpGained={0}
          coinsGained={0}
          defeatReason="movesExceeded"
          consumesLife
          isTutorial={false}
          onContinue={vi.fn()}
          onReplay={vi.fn()}
        />
      </ThemeProvider>,
    );

    expect(screen.getByText(/Défaite/i)).toBeTruthy();
    expect(screen.getByText(/Nombre de coups maximum dépassé/i)).toBeTruthy();
    expect(screen.getByText(/-1 vie/i)).toBeTruthy();
    expect(screen.getByTestId('result-retry-button')).toBeTruthy();
  });

  it('ResultDialog: renders tutorial defeat with immediate retry and no life loss', () => {
    render(
      <ThemeProvider theme={theme}>
        <ResultDialog
          open
          isVictory={false}
          starsEarned={0}
          xpGained={0}
          coinsGained={0}
          defeatReason="opponentWon"
          consumesLife={false}
          isTutorial
          onContinue={vi.fn()}
          onReplay={vi.fn()}
        />
      </ThemeProvider>,
    );

    expect(screen.getByText(/Défaite/i)).toBeTruthy();
    expect(screen.getByTestId('result-retry-button')).toBeTruthy();
    expect(screen.queryByText(/-1 vie/i)).toBeNull();
  });
});
