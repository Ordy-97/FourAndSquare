export { ShopScreen } from './components/ShopScreen.js';
export {
  SHOP_CATALOG,
  getShopItemsByCategory,
  type ShopItemConfig,
  type ShopItemType,
} from './config/index.js';
export {
  canAffordItem,
  isPurchaseDisabled,
  getDisabledReasonKey,
  getItemInventoryCount,
  toPurchaseInput,
} from './services/index.js';
