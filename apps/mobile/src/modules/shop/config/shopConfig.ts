import type { BonusId } from '@fourandsquare/game-core';
import { z } from 'zod';
import rawCatalog from '../data/shopCatalog.json';

export type ShopItemType = 'bonus' | 'bonus_pack' | 'single_life' | 'full_lives';

export const shopItemSchema = z.object({
  id: z.string(),
  type: z.enum(['bonus', 'bonus_pack', 'single_life', 'full_lives']),
  bonusId: z.enum(['hint', 'undo', 'hourglass', 'lock', 'replay']).optional(),
  count: z.number().int().positive(),
  cost: z.number().int().positive(),
  discountPercent: z.number().int().positive().optional(),
  icon: z.string(),
  titleKey: z.string(),
  descriptionKey: z.string(),
});

export type ShopItemConfig = z.infer<typeof shopItemSchema> & {
  readonly bonusId?: BonusId;
};

export const SHOP_CATALOG: readonly ShopItemConfig[] = z
  .array(shopItemSchema)
  .parse(rawCatalog) as readonly ShopItemConfig[];

export function getShopItemsByCategory(
  category: 'bonuses' | 'packs' | 'lives',
): readonly ShopItemConfig[] {
  if (category === 'bonuses') {
    return SHOP_CATALOG.filter((item) => item.type === 'bonus');
  }
  if (category === 'packs') {
    return SHOP_CATALOG.filter((item) => item.type === 'bonus_pack');
  }
  return SHOP_CATALOG.filter((item) => item.type === 'single_life' || item.type === 'full_lives');
}
