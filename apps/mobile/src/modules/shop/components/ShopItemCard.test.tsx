import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '../../../shared/i18n/index.js';
import type { ShopItemConfig } from '../config/index.js';
import { SHOP_CATALOG } from '../config/index.js';
import { ShopItemCard } from './ShopItemCard.js';

describe('ShopItemCard', () => {
  const hintItem = (SHOP_CATALOG.find((i) => i.id === 'bonus_hint') ??
    SHOP_CATALOG[0]) as ShopItemConfig;
  const hintPack = (SHOP_CATALOG.find((i) => i.id === 'pack_hint_3') ??
    SHOP_CATALOG[5]) as ShopItemConfig;
  const lifeItem = (SHOP_CATALOG.find((i) => i.id === 'life_single') ??
    SHOP_CATALOG[10]) as ShopItemConfig;

  it('renders title, description, and owned count for bonus', () => {
    render(
      <ShopItemCard
        item={hintItem}
        walletCoins={100}
        currentLives={3}
        ownedCount={4}
        onPurchase={vi.fn()}
      />,
    );
    expect(screen.getByText('Loupe')).toBeDefined();
    expect(screen.getByTestId('shop-owned-bonus_hint').textContent).toContain('4');
  });

  it('renders discount chip for pack item', () => {
    render(
      <ShopItemCard
        item={hintPack}
        walletCoins={150}
        currentLives={3}
        ownedCount={null}
        onPurchase={vi.fn()}
      />,
    );
    expect(screen.getByText('−15%')).toBeDefined();
    expect(screen.getByText('102')).toBeDefined();
  });

  it('disables button when coins are insufficient', () => {
    render(
      <ShopItemCard
        item={hintItem}
        walletCoins={30}
        currentLives={3}
        ownedCount={0}
        onPurchase={vi.fn()}
      />,
    );
    const btn = screen.getByTestId('shop-buy-bonus_hint');
    expect(btn.hasAttribute('disabled')).toBe(true);
  });

  it('enables button and triggers onPurchase on click when coins are sufficient', () => {
    const handlePurchase = vi.fn();
    render(
      <ShopItemCard
        item={hintItem}
        walletCoins={100}
        currentLives={3}
        ownedCount={0}
        onPurchase={handlePurchase}
      />,
    );
    const btn = screen.getByTestId('shop-buy-bonus_hint');
    expect(btn.hasAttribute('disabled')).toBe(false);
    fireEvent.click(btn);
    expect(handlePurchase).toHaveBeenCalledWith(hintItem);
  });

  it('disables life purchase when lives are at maximum (5)', () => {
    render(
      <ShopItemCard
        item={lifeItem}
        walletCoins={100}
        currentLives={5}
        ownedCount={null}
        onPurchase={vi.fn()}
      />,
    );
    const btn = screen.getByTestId('shop-buy-life_single');
    expect(btn.hasAttribute('disabled')).toBe(true);
  });
});
