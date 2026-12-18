import { MOTIF_IDS, MOTIF_TIER_THRESHOLDS, type MotifId } from '@fourandsquare/game-core';

export const MOTIFS_STORAGE_KEY = 'fourandsquare:motifs:v1' as const;
export const MOTIFS_SCHEMA_VERSION = 1 as const;
export { MOTIF_IDS, MOTIF_TIER_THRESHOLDS };

export interface MotifCatalogEntry {
  readonly id: MotifId;
  readonly nameKey: string;
  readonly descKey: string;
}

export const MOTIF_CATALOG: readonly MotifCatalogEntry[] = MOTIF_IDS.map((id) => ({
  id,
  nameKey: `motifs.names.${id}`,
  descKey: `motifs.descriptions.${id}`,
}));
