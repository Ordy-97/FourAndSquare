import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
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

  it('renders header, title, and coins/lives balances', () => {
    render(
      <MemoryRouter>
        <ShopScreen />
      </MemoryRouter>,
    );
    expect(screen.getByText('Le Comptoir')).toBeDefined();
    expect(screen.getByTestId('shop-coins-balance').textContent).toContain('200');
    expect(screen.getByTestId('shop-lives-balance').textContent).toContain('3/5');
  });

  it('renders all 3 category sections', () => {
    render(
      <MemoryRouter>
        <ShopScreen />
      </MemoryRouter>,
    );
    expect(screen.getByText('Bonus unitaires')).toBeDefined();
    expect(screen.getByText('Packs économiques (−15%)')).toBeDefined();
    expect(screen.getByText('Vies')).toBeDefined();
  });

  it('performs purchase and updates balance and inventory', async () => {
    render(
      <MemoryRouter>
        <ShopScreen />
      </MemoryRouter>,
    );
    const buyHintBtn = screen.getByTestId('shop-buy-bonus_hint');
    fireEvent.click(buyHintBtn);

    const state = useEconomyStore.getState();
    expect(state.coins).toBe(160);
    expect(state.bonusInventory.hint).toBe(2);
  });
});
