import type { MigrationStep, VersionedStorage, VersionedStorageOptions } from './types.js';

interface StoredEnvelope {
  readonly version: number;
  readonly data: unknown;
}

function parseEnvelope(raw: string): StoredEnvelope | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    if (!('version' in parsed) || typeof parsed.version !== 'number') return null;
    if (!('data' in parsed)) return null;
    return { version: parsed.version, data: parsed.data };
  } catch {
    return null;
  }
}

function applyMigrations(
  initialData: unknown,
  startVersion: number,
  targetVersion: number,
  steps: readonly MigrationStep[],
): unknown | null {
  let currentData = initialData;
  let currentVer = startVersion;

  while (currentVer < targetVersion) {
    const nextVer = currentVer + 1;
    const step = steps.find((s) => s.toVersion === nextVer);
    if (!step) return null;
    try {
      currentData = step.migrate(currentData);
      currentVer = nextVer;
    } catch {
      return null;
    }
  }

  return currentVer === targetVersion ? currentData : null;
}

export function createVersionedStorage<T>(
  options: VersionedStorageOptions<T>,
): VersionedStorage<T> {
  const { key, storage, currentVersion, schema, defaultData, migrations = [] } = options;

  async function load(): Promise<T> {
    const raw = await storage.getItem(key);
    if (raw === null) return defaultData;

    const envelope = parseEnvelope(raw);
    if (!envelope || envelope.version > currentVersion) return defaultData;

    const migratedData =
      envelope.version === currentVersion
        ? envelope.data
        : applyMigrations(envelope.data, envelope.version, currentVersion, migrations);

    if (migratedData === null) return defaultData;

    const validationResult = schema.safeParse(migratedData);
    if (!validationResult.success) return defaultData;

    return validationResult.data;
  }

  async function save(data: T): Promise<void> {
    const envelope: StoredEnvelope = { version: currentVersion, data };
    await storage.setItem(key, JSON.stringify(envelope));
  }

  async function reset(): Promise<void> {
    await storage.removeItem(key);
  }

  return { load, save, reset };
}
