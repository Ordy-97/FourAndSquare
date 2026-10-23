import type { ZodType, ZodTypeDef } from 'zod';

export interface StoragePort {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
  clear(): Promise<void>;
}

export interface MigrationStep {
  readonly toVersion: number;
  readonly migrate: (data: unknown) => unknown;
}

export interface VersionedStorageOptions<T> {
  readonly key: string;
  readonly storage: StoragePort;
  readonly currentVersion: number;
  readonly schema: ZodType<T, ZodTypeDef, unknown>;
  readonly defaultData: T;
  readonly migrations?: readonly MigrationStep[];
}

export interface VersionedStorage<T> {
  load(): Promise<T>;
  save(data: T): Promise<void>;
  reset(): Promise<void>;
}
