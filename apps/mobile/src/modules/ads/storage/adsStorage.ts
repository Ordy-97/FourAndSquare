import { systemClockPort, type ClockPort } from '../../../shared/lib/ports/index.js';
import {
  createCapacitorStorage,
  createVersionedStorage,
  type StoragePort,
  type VersionedStorage,
} from '../../../shared/storage/index.js';
import { ADS_STORAGE_KEY, ADS_STORAGE_SCHEMA_VERSION } from '../config/adsConfig.js';
import { adsStateSchema, createDefaultAdsState, type AdsState } from '../model/index.js';
import { readAdsE2eConfig } from '../services/fakeAdsAdapter.js';

let activeStoragePort: StoragePort = createCapacitorStorage();
let activeStorage: VersionedStorage<AdsState> = buildStorage(activeStoragePort);
let activeClock: ClockPort = systemClockPort;
let hasCustomClock = false;

const devE2eClock: ClockPort = {
  now: () => readAdsE2eConfig()?.nowMs ?? systemClockPort.now(),
};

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
  if (!hasCustomClock && import.meta.env.DEV) return devE2eClock;
  return activeClock;
}

export function setAdsClockPort(clock: ClockPort): void {
  hasCustomClock = true;
  activeClock = clock;
}

export function resetAdsClockPort(): void {
  hasCustomClock = false;
  activeClock = systemClockPort;
}
