export const COSMETICS_STORAGE_KEY = 'fourandsquare:cosmetics:v1' as const;
export const COSMETICS_SCHEMA_VERSION = 1 as const;
export const MAX_EQUIPPED_BADGES = 3;

export const COSMETIC_TYPES = [
  'badge',
  'frame',
  'title',
  'gridTheme',
  'pawnSkin',
  'mascotAccessory',
  'avatar',
] as const;

export const COSMETIC_RARITIES = ['common', 'rare', 'legendary'] as const;

export const COSMETIC_EQUIP_SLOTS = [
  'frame',
  'title',
  'badges',
  'gridTheme',
  'pawnSkin',
  'mascot',
  'avatar',
] as const;
