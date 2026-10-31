import type { StoragePort, VersionedStorage } from '../../storage/index.js';
import { createCapacitorStorage, createVersionedStorage } from '../../storage/index.js';
import type { TourStorageData } from '../model/types.js';
import { tourStorageDataSchema } from '../model/types.js';

export const TOUR_STORAGE_KEY = 'fourandsquare:tour:v1';
export const TOUR_SCHEMA_VERSION = 1;

const defaultTourData: TourStorageData = {
  completedTourIds: [],
  skippedTourIds: [],
  completedStepIds: [],
};

let activeStoragePort: StoragePort = createCapacitorStorage();
let activeVersionedStorage: VersionedStorage<TourStorageData> = buildStorage(activeStoragePort);
let cachedTourData: TourStorageData = defaultTourData;

function buildStorage(port: StoragePort): VersionedStorage<TourStorageData> {
  return createVersionedStorage<TourStorageData>({
    key: TOUR_STORAGE_KEY,
    storage: port,
    currentVersion: TOUR_SCHEMA_VERSION,
    schema: tourStorageDataSchema,
    defaultData: defaultTourData,
  });
}

export function setTourStoragePort(port: StoragePort): void {
  activeStoragePort = port;
  activeVersionedStorage = buildStorage(port);
  cachedTourData = defaultTourData;
}

export function getTourStorage(): VersionedStorage<TourStorageData> {
  return activeVersionedStorage;
}

export async function loadTourData(): Promise<TourStorageData> {
  const data = await activeVersionedStorage.load();
  cachedTourData = data;
  return data;
}

export function isTourDone(tourId: string): boolean {
  return (
    cachedTourData.completedTourIds.includes(tourId) ||
    cachedTourData.skippedTourIds.includes(tourId)
  );
}

export function isStepDone(tourId: string, stepId: string): boolean {
  const compositeKey = `${tourId}:${stepId}`;
  return isTourDone(tourId) || cachedTourData.completedStepIds.includes(compositeKey);
}

export async function markTourCompleted(tourId: string): Promise<void> {
  if (cachedTourData.completedTourIds.includes(tourId)) return;
  const nextData: TourStorageData = {
    ...cachedTourData,
    completedTourIds: [...cachedTourData.completedTourIds, tourId],
  };
  cachedTourData = nextData;
  await activeVersionedStorage.save(nextData);
}

export async function markTourSkipped(tourId: string): Promise<void> {
  if (cachedTourData.skippedTourIds.includes(tourId)) return;
  const nextData: TourStorageData = {
    ...cachedTourData,
    skippedTourIds: [...cachedTourData.skippedTourIds, tourId],
  };
  cachedTourData = nextData;
  await activeVersionedStorage.save(nextData);
}

export async function markStepCompleted(tourId: string, stepId: string): Promise<void> {
  const compositeKey = `${tourId}:${stepId}`;
  if (cachedTourData.completedStepIds.includes(compositeKey)) return;
  const nextData: TourStorageData = {
    ...cachedTourData,
    completedStepIds: [...cachedTourData.completedStepIds, compositeKey],
  };
  cachedTourData = nextData;
  await activeVersionedStorage.save(nextData);
}

export async function resetTourStorage(): Promise<void> {
  cachedTourData = defaultTourData;
  await activeVersionedStorage.save(defaultTourData);
}
