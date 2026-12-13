import rawCatalog from './catalog.json';
import { cosmeticCatalogSchema, type CosmeticCatalogItem } from '../model/schema.js';

export function parseCosmeticCatalog(raw: unknown): readonly CosmeticCatalogItem[] {
  const items = cosmeticCatalogSchema.parse(raw);
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) {
      throw new Error(`Duplicate cosmetic catalog id: ${item.id}`);
    }
    seen.add(item.id);
  }
  return items;
}

let cachedCatalog: readonly CosmeticCatalogItem[] | null = null;

export function getCosmeticCatalog(): readonly CosmeticCatalogItem[] {
  if (!cachedCatalog) {
    cachedCatalog = parseCosmeticCatalog(rawCatalog);
  }
  return cachedCatalog;
}

export function findCatalogItem(
  id: string,
  catalog: readonly CosmeticCatalogItem[] = getCosmeticCatalog(),
): CosmeticCatalogItem | undefined {
  return catalog.find((item) => item.id === id);
}
