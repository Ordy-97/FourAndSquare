import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../app/theme/index.js';
import { recordLevelResult, resetAdventureStatsForTests } from '../storage/index.js';
import { DevStatsScreen } from './DevStatsScreen.js';

describe('DevStatsScreen component', () => {
  beforeEach(() => {
    resetAdventureStatsForTests();
  });

  it('renders empty stats message when no levels played', async () => {
    render(
      <ThemeProvider theme={theme}>
        <DevStatsScreen />
      </ThemeProvider>,
    );
    expect(screen.getByText(/Statistiques Aventure \(Dev\)/i)).toBeTruthy();
    expect(
      await screen.findByText(/Aucune statistique de niveau enregistrée pour l'instant/i),
    ).toBeTruthy();
  });

  it('renders level statistics row and handles copy action', async () => {
    recordLevelResult('level-1', {
      isVictory: true,
      movesCount: 12,
      durationMs: 8000,
      starsEarned: 3,
    });

    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    render(
      <ThemeProvider theme={theme}>
        <DevStatsScreen />
      </ThemeProvider>,
    );

    expect(await screen.findByText('level-1')).toBeTruthy();
    expect(screen.getByText('3 ★')).toBeTruthy();

    const copyBtn = screen.getByRole('button', { name: /copier en json/i });
    fireEvent.click(copyBtn);

    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalled();
      expect(screen.getByRole('button', { name: /copié !/i })).toBeTruthy();
    });
  });
});
