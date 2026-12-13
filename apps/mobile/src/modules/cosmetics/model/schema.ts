import { z } from 'zod';
import {
  COSMETIC_EQUIP_SLOTS,
  COSMETIC_RARITIES,
  COSMETIC_TYPES,
  MAX_EQUIPPED_BADGES,
} from '../config/cosmeticsConfig.js';

export const cosmeticTypeSchema = z.enum(COSMETIC_TYPES);
export const cosmeticRaritySchema = z.enum(COSMETIC_RARITIES);
export const cosmeticEquipSlotSchema = z.enum(COSMETIC_EQUIP_SLOTS);

export const cosmeticCatalogItemSchema = z.object({
  id: z.string().min(1),
  type: cosmeticTypeSchema,
  rarity: cosmeticRaritySchema,
  nameKey: z.string().min(1),
  asset: z.string().min(1),
  source: z.string().min(1),
});

export const cosmeticCatalogSchema = z.array(cosmeticCatalogItemSchema);

export const ownedCosmeticEntrySchema = z.object({
  at: z.number().int().nonnegative(),
  source: z.string().min(1),
});

export const equippedCosmeticsSchema = z.object({
  frame: z.string().min(1).nullable().default(null),
  title: z.string().min(1).nullable().default(null),
  badges: z.array(z.string().min(1)).max(MAX_EQUIPPED_BADGES).default([]),
  gridTheme: z.string().min(1).nullable().default(null),
  pawnSkin: z.string().min(1).nullable().default(null),
  mascot: z.array(z.string().min(1)).default([]),
  avatar: z.string().min(1).nullable().default(null),
});

export const cosmeticsDataSchema = z.object({
  owned: z.record(z.string().min(1), ownedCosmeticEntrySchema).default({}),
  equipped: equippedCosmeticsSchema.default({}),
});

export type CosmeticType = z.infer<typeof cosmeticTypeSchema>;
export type CosmeticRarity = z.infer<typeof cosmeticRaritySchema>;
export type CosmeticEquipSlot = z.infer<typeof cosmeticEquipSlotSchema>;
export type CosmeticCatalogItem = z.infer<typeof cosmeticCatalogItemSchema>;
export type OwnedCosmeticEntry = z.infer<typeof ownedCosmeticEntrySchema>;
export type EquippedCosmetics = z.infer<typeof equippedCosmeticsSchema>;
export type CosmeticsData = z.infer<typeof cosmeticsDataSchema>;

export interface OwnedCatalogItem {
  readonly item: CosmeticCatalogItem;
  readonly owned: OwnedCosmeticEntry;
}

export const DEFAULT_COSMETICS_DATA: CosmeticsData = {
  owned: {},
  equipped: {
    frame: null,
    title: null,
    badges: [],
    gridTheme: null,
    pawnSkin: null,
    mascot: [],
    avatar: null,
  },
};
