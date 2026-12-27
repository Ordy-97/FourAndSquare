import type { BonusId } from '@fourandsquare/game-core';
import { getShopItemsByCategory } from './shopConfig.js';

export interface DailyOfferItemPart {
  readonly bonusId: BonusId;
  readonly count: number;
}

export interface DailyOfferDefinition {
  readonly id: string;
  readonly titleKey: string;
  readonly items: readonly DailyOfferItemPart[];
  readonly offerCost: number;
}

export interface ShopChestOffer {
  readonly kind: 'argent' | 'or';
  readonly cost: number;
  readonly subtitleKey: string;
}

export const SHOP_CHEST_OFFERS: readonly ShopChestOffer[] = [
  { kind: 'argent', cost: 150, subtitleKey: 'shop.chests.argentSubtitle' },
  { kind: 'or', cost: 400, subtitleKey: 'shop.chests.orSubtitle' },
];

export const DAILY_OFFERS: readonly DailyOfferDefinition[] = [
  {
    id: 'strategist',
    titleKey: 'shop.dailyOffer.packs.strategist',
    items: [
      { bonusId: 'hint', count: 3 },
      { bonusId: 'hourglass', count: 2 },
    ],
    offerCost: 165,
  },
  {
    id: 'guardian',
    titleKey: 'shop.dailyOffer.packs.guardian',
    items: [
      { bonusId: 'lock', count: 2 },
      { bonusId: 'undo', count: 2 },
    ],
    offerCost: 180,
  },
  {
    id: 'master',
    titleKey: 'shop.dailyOffer.packs.master',
    items: [
      { bonusId: 'replay', count: 2 },
      { bonusId: 'hint', count: 2 },
    ],
    offerCost: 195,
  },
];

export function computeOfferOriginalCost(offer: DailyOfferDefinition): number {
  const singles = getShopItemsByCategory('bonuses');
  return offer.items.reduce((sum, part) => {
    const unit = singles.find((item) => item.bonusId === part.bonusId);
    return sum + (unit?.cost ?? 0) * part.count;
  }, 0);
}

export function selectDailyOfferForDay(dayKey: string): DailyOfferDefinition {
  let hash = 0;
  for (let i = 0; i < dayKey.length; i += 1) {
    hash = (hash * 31 + dayKey.charCodeAt(i)) >>> 0;
  }
  const idx = hash % DAILY_OFFERS.length;
  return DAILY_OFFERS[idx] ?? (DAILY_OFFERS[0] as DailyOfferDefinition);
}
