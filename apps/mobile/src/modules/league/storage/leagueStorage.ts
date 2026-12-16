import {
  createCapacitorStorage,
  createVersionedStorage,
  type StoragePort,
  type VersionedStorage,
} from '../../../shared/storage/index.js';
import { LEAGUE_SCHEMA_VERSION, LEAGUE_STORAGE_KEY } from '../config/leagueConfig.js';
import {
  DEFAULT_LEAGUE_LOCAL_DATA,
  leagueLocalDataSchema,
  leagueMigrations,
  type LeagueLocalData,
} from '../model/schema.js';

let customPort: StoragePort | null = null;
let cachedStorage: VersionedStorage<LeagueLocalData> | null = null;

export function setLeagueStoragePort(port: StoragePort | null): void {
  customPort = port;
  cachedStorage = null;
}

export function getLeagueStorage(): VersionedStorage<LeagueLocalData> {
  if (!cachedStorage) {
    cachedStorage = createVersionedStorage<LeagueLocalData>({
      key: LEAGUE_STORAGE_KEY,
      currentVersion: LEAGUE_SCHEMA_VERSION,
      schema: leagueLocalDataSchema,
      defaultData: DEFAULT_LEAGUE_LOCAL_DATA,
      migrations: leagueMigrations,
      storage: customPort ?? createCapacitorStorage(),
    });
  }
  return cachedStorage;
}
