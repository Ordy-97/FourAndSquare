import { z } from 'zod';
import type { StoragePort, VersionedStorage } from '../storage/index.js';
import { createCapacitorStorage, createVersionedStorage } from '../storage/index.js';

export const TUTORIAL_STORAGE_KEY = 'fas_tutorial_v1';
export const TUTORIAL_SCHEMA_VERSION = 1;

export const tutorialDataSchema = z.object({
  completedStepIds: z.array(z.string()),
  seenIntroKeys: z.array(z.string()),
  seenRuleVariants: z.array(z.string()).default([]),
  firstLaunchDone: z.boolean(),
});

export type TutorialData = z.infer<typeof tutorialDataSchema>;

const defaultTutorialData: TutorialData = {
  completedStepIds: [],
  seenIntroKeys: [],
  seenRuleVariants: [],
  firstLaunchDone: false,
};

let activeStoragePort: StoragePort = createCapacitorStorage();
let activeVersionedStorage: VersionedStorage<TutorialData> = buildStorage(activeStoragePort);
let cachedTutorialData: TutorialData = defaultTutorialData;

function buildStorage(port: StoragePort): VersionedStorage<TutorialData> {
  return createVersionedStorage<TutorialData>({
    key: TUTORIAL_STORAGE_KEY,
    storage: port,
    currentVersion: TUTORIAL_SCHEMA_VERSION,
    schema: tutorialDataSchema,
    defaultData: defaultTutorialData,
  });
}

export function setTutorialStoragePort(port: StoragePort): void {
  activeStoragePort = port;
  activeVersionedStorage = buildStorage(port);
  cachedTutorialData = defaultTutorialData;
}

export function getTutorialStorage(): VersionedStorage<TutorialData> {
  return activeVersionedStorage;
}

export async function loadTutorialData(): Promise<TutorialData> {
  const data = await activeVersionedStorage.load();
  cachedTutorialData = data;
  return data;
}

export function isStepCompleted(stepId: string): boolean {
  return cachedTutorialData.completedStepIds.includes(stepId);
}

export async function markStepCompleted(stepId: string): Promise<void> {
  if (cachedTutorialData.completedStepIds.includes(stepId)) return;
  const nextData: TutorialData = {
    ...cachedTutorialData,
    completedStepIds: [...cachedTutorialData.completedStepIds, stepId],
  };
  cachedTutorialData = nextData;
  await activeVersionedStorage.save(nextData);
}

export function isIntroSeen(introKey: string): boolean {
  return cachedTutorialData.seenIntroKeys.includes(introKey);
}

export async function markIntroSeen(introKey: string): Promise<void> {
  if (cachedTutorialData.seenIntroKeys.includes(introKey)) return;
  const nextData: TutorialData = {
    ...cachedTutorialData,
    seenIntroKeys: [...cachedTutorialData.seenIntroKeys, introKey],
  };
  cachedTutorialData = nextData;
  await activeVersionedStorage.save(nextData);
}

export function isRuleVariantSeen(variantId: string): boolean {
  return cachedTutorialData.seenRuleVariants.includes(variantId);
}

export async function markRuleVariantSeen(variantId: string): Promise<void> {
  if (cachedTutorialData.seenRuleVariants.includes(variantId)) return;
  const nextData: TutorialData = {
    ...cachedTutorialData,
    seenRuleVariants: [...cachedTutorialData.seenRuleVariants, variantId],
  };
  cachedTutorialData = nextData;
  await activeVersionedStorage.save(nextData);
}

export function isFirstLaunchDone(): boolean {
  return cachedTutorialData.firstLaunchDone;
}

export async function markFirstLaunchDone(): Promise<void> {
  if (cachedTutorialData.firstLaunchDone) return;
  const nextData: TutorialData = {
    ...cachedTutorialData,
    firstLaunchDone: true,
  };
  cachedTutorialData = nextData;
  await activeVersionedStorage.save(nextData);
}

export async function resetTutorialData(): Promise<void> {
  cachedTutorialData = defaultTutorialData;
  await activeVersionedStorage.save(defaultTutorialData);
}
