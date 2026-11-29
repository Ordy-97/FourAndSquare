import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../app/theme/index.js';
import '../../../shared/i18n/index.js';
import { getShopItemsByCategory } from '../config/index.js';
import { getBonusBundleItems, type BonusBundleDisplayItem } from '../services/index.js';
import { ShopBonusCard } from './ShopBonusCard.js';
import { ShopFeaturedBonusCard } from './ShopFeaturedBonusCard.js';

function requireEntry(
  list: readonly BonusBundleDisplayItem[],
  index: number,
): BonusBundleDisplayItem {
  const item = list[index];
  if (!item) throw new Error(`Missing test entry at index ${index}`);
  return item;
}

describe('ShopBonusCard and ShopFeaturedBonusCard', () => {
  const bonuses = getShopItemsByCategory('bonuses');
  const packs = getShopItemsByCategory('packs');
  const x1Entries = getBonusBundleItems(bonuses, packs, 'x1');
  const x3Entries = getBonusBundleItems(bonuses, packs, 'x3');
  const hintX1 = requireEntry(x1Entries, 0);
  const hintX3 = requireEntry(x3Entries, 0);
  const replayX1 = requireEntry(x1Entries, 4);

  it('renders standard x1 bonus card with tag, owned count and buy price', () => {
    render(
      <ThemeProvider theme={theme}>
        <ShopBonusCard
          entry={hintX1}
          bundleMode="x1"
          walletCoins={100}
          ownedCount={4}
          isArmed={false}
          onPurchase={vi.fn()}
        />
      </ThemeProvider>,
    );
    expect(screen.getByText('Loupe')).toBeTruthy();
    expect(screen.getByText('Puzzles')).toBeTruthy();
    expect(screen.getByTestId('shop-owned-bonus_hint').textContent).toBe('×4');
    expect(screen.getByText('40')).toBeTruthy();
  });

  it('renders savings badge and strikethrough original total in x3 pack mode', () => {
    render(
      <ThemeProvider theme={theme}>
        <ShopBonusCard
          entry={hintX3}
          bundleMode="x3"
          walletCoins={150}
          ownedCount={2}
          isArmed={false}
          onPurchase={vi.fn()}
        />
      </ThemeProvider>,
    );
    expect(screen.getByText('×3 · Éco. −18')).toBeTruthy();
    expect(screen.getByText('120')).toBeTruthy();
    expect(screen.getByText('102')).toBeTruthy();
  });

  it('displays inline confirmation state when armed', () => {
    render(
      <ThemeProvider theme={theme}>
        <ShopBonusCard
          entry={hintX1}
          bundleMode="x1"
          walletCoins={100}
          ownedCount={1}
          isArmed
          onPurchase={vi.fn()}
        />
      </ThemeProvider>,
    );
    expect(screen.getByText(/Confirmer · 40/)).toBeTruthy();
  });

  it('disables buy button when walletCoins is below item cost', () => {
    render(
      <ThemeProvider theme={theme}>
        <ShopBonusCard
          entry={hintX1}
          bundleMode="x1"
          walletCoins={20}
          ownedCount={0}
          isArmed={false}
          onPurchase={vi.fn()}
        />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('shop-buy-bonus_hint').hasAttribute('disabled')).toBe(true);
  });

  it('renders featured replay card and triggers onPurchase on click', () => {
    const onPurchase = vi.fn();
    render(
      <ThemeProvider theme={theme}>
        <ShopFeaturedBonusCard
          entry={replayX1}
          bundleMode="x1"
          walletCoins={200}
          ownedCount={1}
          isArmed={false}
          onPurchase={onPurchase}
        />
      </ThemeProvider>,
    );
    expect(screen.getByText('Bonus Élite')).toBeTruthy();
    fireEvent.click(screen.getByTestId('shop-buy-bonus_replay'));
    expect(onPurchase).toHaveBeenCalledTimes(1);
  });
});
