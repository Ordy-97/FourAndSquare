import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { createGame } from '@fourandsquare/game-core';
import { theme } from '../../../app/theme/index.js';
import '../../../shared/i18n/index.js';
import { TurnPillsBar } from './TurnPillsBar.js';

describe('TurnPillsBar', () => {
  it('highlights player1 active pill and renders DiceBear avatars', () => {
    const state = createGame({ nbRow: 5, nbCol: 5, only: false, iaLevel: 3 });
    render(
      <ThemeProvider theme={theme}>
        <TurnPillsBar state={state} aiThinking={false} isBonusTurn={false} />
      </ThemeProvider>,
    );

    const p1 = screen.getByTestId('turn-pill-p1');
    const p2 = screen.getByTestId('turn-pill-p2');
    expect(p1.getAttribute('data-active')).toBe('true');
    expect(p2.getAttribute('data-active')).toBe('false');
    expect(screen.getByTestId('turn-pill-p1-name').textContent).toBe('Toi');
    expect(screen.getByTestId('turn-pill-p2-name').textContent).toBe('Rouge');
    expect(screen.queryByTestId('turn-pill-p2-status')).toBeNull();
    expect(screen.getAllByRole('img')).toHaveLength(2);
  });

  it('shows AI thinking status inside AI pill when active and thinking', () => {
    const base = createGame({ nbRow: 5, nbCol: 5, only: false, iaLevel: 3 });
    const aiState = { ...base, activePlayer: 'player2' as const };
    render(
      <ThemeProvider theme={theme}>
        <TurnPillsBar state={aiState} aiThinking={true} isBonusTurn={true} />
      </ThemeProvider>,
    );

    const p1 = screen.getByTestId('turn-pill-p1');
    const p2 = screen.getByTestId('turn-pill-p2');
    expect(p1.getAttribute('data-active')).toBe('false');
    expect(p2.getAttribute('data-active')).toBe('true');
    expect(p2.getAttribute('data-thinking')).toBe('true');
    expect(screen.getByTestId('turn-pill-p2-status').textContent).toMatch(/réfléchit/i);
    // AI never shows replay badge
    expect(screen.queryByTestId('turn-pill-replay-badge')).toBeNull();
  });
});
