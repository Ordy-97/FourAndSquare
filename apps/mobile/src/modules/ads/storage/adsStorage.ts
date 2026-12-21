import { systemClockPort, type ClockPort } from '../../../shared/lib/ports/index.js';
import {
  createCapacitorStorage,
  createVersionedStorage,
  type StoragePort,
  type VersionedStorage,
} from '../../../shared/storage/index.js';
import { ADS_STORAGE_KEY, ADS_STORAGE_SCHEMA_VERSION } from '../config/adsConfig.js';
import { adsStateSchema, createDefaultAdsState, type AdsState } from '../model/index.js';

let activeStoragePort: StoragePort = createCapacitorStorage();
let activeStorage: VersionedStorage<AdsState> = buildStorage(activeStoragePort);
let activeClock: ClockPort = systemClockPort;

function buildStorage(port: StoragePort): VersionedStorage<AdsState> {
  return createVersionedStorage<AdsState>({
    key: ADS_STORAGE_KEY,
    storage: port,
    currentVersion: ADS_STORAGE_SCHEMA_VERSION,
    schema: adsStateSchema,
    defaultData: createDefaultAdsState(''),
  });
}

export function getAdsStorage(): VersionedStorage<AdsState> {
  return activeStorage;
}

export function setAdsStoragePort(port: StoragePort): void {
  activeStoragePort = port;
  activeStorage = buildStorage(port);
}

export function resetAdsStoragePort(): void {
  setAdsStoragePort(createCapacitorStorage());
}

export function getAdsClock(): ClockPort {
  return activeClock;
}

export function setAdsClockPort(clock: ClockPort): void {
  activeClock = clock;
}

export function resetAdsClockPort(): void {
  activeClock = systemClockPort;
}
