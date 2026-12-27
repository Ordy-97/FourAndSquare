import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../app/theme/index.js';
import { resetFeatureFlagOverrides, setFeatureFlagOverride } from '../../../shared/config/index.js';
import '../../../shared/i18n/index.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { defaultEconomyData, setEconomyStoragePort, useEconomyStore } from '../../economy/index.js';
import {
  DEFAULT_REWARDS_DATA,
  resetRewardsStoragePort,
  setRewardsStoragePort,
  useRewardsStore,
} from '../../rewards/index.js';
import { resetShopStoragePort, setShopStoragePort } from '../storage/shopStorage.js';
import { ShopScreen } from './ShopScreen.js';

function renderShop() {
  return render(
    <MemoryRouter>
      <ThemeProvider theme={theme}>
        <ShopScreen />
      </ThemeProvider>
    </MemoryRouter>,
  );
}

describe('ShopScreen', () => {
  beforeEach(() => {
    setShopStoragePort(createMemoryStorage());
    setRewardsStoragePort(createMemoryStorage());
    setEconomyStoragePort(createMemoryStorage());
    useEconomyStore.setState({
      ...defaultEconomyData,
      coins: 300,
      lives: 3,
      bonusInventory: { hint: 1, undo: 0, hourglass: 0, lock: 0, replay: 0 },
      isLoaded: true,
      shopUnlocked: true,
      isShopUnlocked: true,
    });
    useRewardsStore.setState({ ...DEFAULT_REWARDS_DATA, isLoaded: true });
  });

  afterEach(() => {
    resetFeatureFlagOverrides();
    resetShopStoragePort();
    resetRewardsStoragePort();
  });

  it('hides Offers and Chests tabs when rewards flag is off and keeps Bonuses and Lives', () => {
    setFeatureFlagOverride('rewards', false);
    renderShop();
    expect(screen.getByText('Boutique')).toBeTruthy();
    expect(screen.getByTestId('shop-inventory-strip')).toBeTruthy();
    expect(screen.queryByTestId('shop-tab-offers')).toBeNull();
    expect(screen.queryByTestId('shop-tab-chests')).toBeNull();
    expect(screen.getByTestId('shop-tab-bonuses')).toBeTruthy();
    expect(screen.getByTestId('shop-tab-lives')).toBeTruthy();
  });

  it('switches between single and x3 pack modes with exact catalog prices', () => {
    setFeatureFlagOverride('rewards', false);
    renderShop();
    expect(screen.getByTestId('shop-buy-bonus_hint')).toBeTruthy();
    fireEvent.click(screen.getByTestId('shop-mode-x3'));
    expect(screen.getByTestId('shop-buy-pack_hint_3').textContent).toContain('102');
  });

  it('performs 2-step inline confirmation purchase and updates store', async () => {
    setFeatureFlagOverride('rewards', false);
    renderShop();
    const buyHintBtn = screen.getByTestId('shop-buy-bonus_hint');
    fireEvent.click(buyHintBtn);
    expect(buyHintBtn.textContent).toMatch(/Confirmer · 40/);
    expect(useEconomyStore.getState().coins).toBe(300);

    fireEvent.click(buyHintBtn);
    await waitFor(() => {
      expect(useEconomyStore.getState().coins).toBe(260);
      expect(useEconomyStore.getState().bonusInventory.hint).toBe(2);
    });
  });

  it('shows Daily Offer once per day and disables chest purchase when slots are full', async () => {
    setFeatureFlagOverride('rewards', true);
    renderShop();
    expect(screen.getByTestId('shop-tab-offers')).toBeTruthy();
    expect(screen.getByTestId('shop-tab-chests')).toBeTruthy();
    fireEvent.click(screen.getByTestId('shop-buy-daily-offer'));
    await waitFor(() => {
      expect(screen.getByTestId('shop-buy-daily-offer').hasAttribute('disabled')).toBe(true);
      expect(screen.getByTestId('shop-buy-daily-offer').textContent).toMatch(/Acheté/);
    });

    const full = (id: string) => ({
      id,
      kind: 'bois' as const,
      source: 'adventure' as const,
      sourceId: id,
      earnedAt: 1,
      startedAt: 1,
      durationMs: 900_000,
      readyAt: null,
    });
    useRewardsStore.setState({
      chests: {
        ...DEFAULT_REWARDS_DATA.chests,
        slots: [full('1'), full('2'), full('3')],
        reserve: full('r'),
      },
    });
    await waitFor(() => {
      expect(screen.getByTestId('shop-buy-chest-argent').hasAttribute('disabled')).toBe(true);
      expect(screen.getByTestId('shop-buy-chest-argent').textContent).toMatch(
        /Emplacements pleins/,
      );
    });
  });

  it('shows insufficient coins message when buying a chest without enough coins', async () => {
    setFeatureFlagOverride('rewards', true);
    useEconomyStore.setState({ coins: 100 });
    renderShop();
    fireEvent.click(screen.getByTestId('shop-buy-chest-argent'));
    await waitFor(() => {
      expect(screen.getByTestId('shop-error-snackbar').textContent).toMatch(
        /Il te manque 50 pièces/,
      );
      expect(useEconomyStore.getState().coins).toBe(100);
    });
  });
});
