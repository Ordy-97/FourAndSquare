import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../app/theme/index.js';
import '../../../shared/i18n/index.js';
import { useEconomyStore } from '../../economy/index.js';
import { ShopScreen } from './ShopScreen.js';

describe('ShopScreen', () => {
  beforeEach(() => {
    useEconomyStore.setState({
      coins: 200,
      lives: 3,
      bonusInventory: { hint: 1, undo: 0, hourglass: 0, lock: 0, replay: 0 },
      isLoaded: true,
      shopUnlocked: true,
      isShopUnlocked: true,
    });
  });

  it('renders header, bag strip, hero banner, and both shop sections', () => {
    render(
      <MemoryRouter>
        <ThemeProvider theme={theme}>
          <ShopScreen />
        </ThemeProvider>
      </MemoryRouter>,
    );
    expect(screen.getByText('Le Comptoir')).toBeTruthy();
    expect(screen.getByTestId('shop-coins-balance').textContent).toBe('200');
    expect(screen.getByTestId('shop-lives-balance').textContent).toBe('3/5');
    expect(screen.getByTestId('shop-inventory-strip')).toBeTruthy();
    expect(screen.getByText('Bonus Tactiques')).toBeTruthy();
    expect(screen.getByText('Vies Aventure')).toBeTruthy();
  });

  it('switches between x1 and x3 strategist pack modes', () => {
    render(
      <MemoryRouter>
        <ThemeProvider theme={theme}>
          <ShopScreen />
        </ThemeProvider>
      </MemoryRouter>,
    );
    expect(screen.getByTestId('shop-buy-bonus_hint')).toBeTruthy();
    fireEvent.click(screen.getByTestId('shop-mode-x3'));
    expect(screen.getByTestId('shop-buy-pack_hint_3')).toBeTruthy();
    expect(screen.getByText('102')).toBeTruthy();
  });

  it('performs 2-step inline confirmation purchase and updates store', async () => {
    render(
      <MemoryRouter>
        <ThemeProvider theme={theme}>
          <ShopScreen />
        </ThemeProvider>
      </MemoryRouter>,
    );
    const buyHintBtn = screen.getByTestId('shop-buy-bonus_hint');
    fireEvent.click(buyHintBtn);
    expect(screen.getByText(/Confirmer · 40/)).toBeTruthy();
    expect(useEconomyStore.getState().coins).toBe(200);

    fireEvent.click(screen.getByTestId('shop-buy-bonus_hint'));
    await waitFor(() => {
      expect(useEconomyStore.getState().coins).toBe(160);
      expect(useEconomyStore.getState().bonusInventory.hint).toBe(2);
    });
  });
});
