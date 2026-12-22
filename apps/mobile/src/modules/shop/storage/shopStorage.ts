import { z } from 'zod';
import {
  createCapacitorStorage,
  createVersionedStorage,
  type StoragePort,
  type VersionedStorage,
} from '../../../shared/storage/index.js';

export const SHOP_STORAGE_KEY = 'fourandsquare:shop:v1';
export const SHOP_SCHEMA_VERSION = 1;

export const shopDataSchema = z.object({
  lastDailyOfferDayKey: z.string().nullable().default(null),
  chestPurchaseCounter: z.number().int().nonnegative().default(0),
});

export type ShopData = z.infer<typeof shopDataSchema>;

export const DEFAULT_SHOP_DATA: ShopData = {
  lastDailyOfferDayKey: null,
  chestPurchaseCounter: 0,
};

let activePort: StoragePort | null = null;

export function setShopStoragePort(port: StoragePort): void {
  activePort = port;
}

export function getShopStorage(): VersionedStorage<ShopData> {
  return createVersionedStorage<ShopData>({
    key: SHOP_STORAGE_KEY,
    storage: activePort ?? createCapacitorStorage(),
    currentVersion: SHOP_SCHEMA_VERSION,
    schema: shopDataSchema,
    defaultData: DEFAULT_SHOP_DATA,
  });
}

export function resetShopStoragePort(): void {
  activePort = null;
}
