export {
  COSMETICS_STORAGE_KEY,
  COSMETICS_SCHEMA_VERSION,
  MAX_EQUIPPED_BADGES,
  COSMETIC_TYPES,
  COSMETIC_RARITIES,
  COSMETIC_EQUIP_SLOTS,
} from './config/cosmeticsConfig.js';
export {
  cosmeticTypeSchema,
  cosmeticRaritySchema,
  cosmeticEquipSlotSchema,
  cosmeticCatalogItemSchema,
  cosmeticCatalogSchema,
  ownedCosmeticEntrySchema,
  equippedCosmeticsSchema,
  cosmeticsDataSchema,
  DEFAULT_COSMETICS_DATA,
} from './model/schema.js';
export type {
  CosmeticType,
  CosmeticRarity,
  CosmeticEquipSlot,
  CosmeticCatalogItem,
  OwnedCosmeticEntry,
  EquippedCosmetics,
  CosmeticsData,
  OwnedCatalogItem,
} from './model/schema.js';
export { getCosmeticCatalog, findCatalogItem, parseCosmeticCatalog } from './data/catalogLoader.js';
export { getCosmeticArtUrl } from './data/cosmeticAssets.js';
export { resolveFrameAccentColor, resolveGridThemeChapter } from './data/cosmeticThemes.js';
export { setCosmeticsStoragePort, getCosmeticsStorage } from './storage/cosmeticsStorage.js';
export { isItemEquipped, useCosmeticsStore } from './store/cosmeticsStore.js';
export { CosmeticAvatarFrame } from './components/CosmeticAvatarFrame.js';
export {
  EquippedTitleAndBadges,
  type EquippedCosmeticSummary,
} from './components/EquippedTitleAndBadges.js';
export { ProfileScreen } from './components/ProfileScreen.js';
export {
  SLOT_TO_COSMETIC_TYPE,
  grantCosmeticInState,
  equipCosmeticInState,
  unequipCosmeticInState,
  listOwnedInState,
} from './services/cosmeticsState.js';
export type { EquipFailureReason, EquipCosmeticResult } from './services/cosmeticsState.js';
export { createCosmeticsService, getCosmeticsService } from './services/cosmeticsService.js';
export type {
  CosmeticsService,
  CosmeticsServiceOptions,
  GrantCosmeticResult,
} from './services/cosmeticsService.js';
