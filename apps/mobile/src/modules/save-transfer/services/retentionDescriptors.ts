import type { z } from 'zod';
import type { MigrationStep } from '../../../shared/storage/index.js';
import type { TransferableStorageKey } from '../config/saveTransferConfig.js';

export interface StorageDescriptor {
  readonly key: TransferableStorageKey;
  readonly currentVersion: number;
  readonly schema: z.ZodTypeAny;
  readonly migrations?: readonly MigrationStep[];
}

export function makeDescriptor(
  key: TransferableStorageKey,
  currentVersion: number,
  schema: z.ZodTypeAny,
  migrations?: readonly MigrationStep[],
): StorageDescriptor {
  return migrations ? { key, currentVersion, schema, migrations } : { key, currentVersion, schema };
}

export async function buildRetentionDescriptors(): Promise<
  Partial<Record<TransferableStorageKey, StorageDescriptor>>
> {
  const [cosmetics, motifs, sanctuary, discovery, league] = await Promise.all([
    import('../../cosmetics/index.js'),
    import('../../motifs/index.js'),
    import('../../sanctuary/index.js'),
    import('../../discovery/index.js'),
    import('../../league/index.js'),
  ]);
  return {
    [cosmetics.COSMETICS_STORAGE_KEY]: makeDescriptor(
      cosmetics.COSMETICS_STORAGE_KEY,
      cosmetics.COSMETICS_SCHEMA_VERSION,
      cosmetics.cosmeticsDataSchema,
    ),
    [motifs.MOTIFS_STORAGE_KEY]: makeDescriptor(
      motifs.MOTIFS_STORAGE_KEY,
      motifs.MOTIFS_SCHEMA_VERSION,
      motifs.motifsDataSchema,
    ),
    [sanctuary.SANCTUARY_STORAGE_KEY]: makeDescriptor(
      sanctuary.SANCTUARY_STORAGE_KEY,
      sanctuary.SANCTUARY_SCHEMA_VERSION,
      sanctuary.sanctuaryDataSchema,
    ),
    [discovery.DISCOVERY_STORAGE_KEY]: makeDescriptor(
      discovery.DISCOVERY_STORAGE_KEY,
      discovery.DISCOVERY_SCHEMA_VERSION,
      discovery.discoveryDataSchema,
    ),
    [league.LEAGUE_STORAGE_KEY]: makeDescriptor(
      league.LEAGUE_STORAGE_KEY,
      league.LEAGUE_SCHEMA_VERSION,
      league.leagueLocalDataSchema,
      league.leagueMigrations,
    ),
  };
}
