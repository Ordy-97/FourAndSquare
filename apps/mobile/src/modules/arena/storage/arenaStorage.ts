import {
  createCapacitorStorage,
  createVersionedStorage,
  type StoragePort,
  type VersionedStorage,
} from '../../../shared/storage/index.js';
import {
  ARENA_STORAGE_KEY,
  ARENA_STORAGE_VERSION,
  arenaLocalSessionSchema,
  DEFAULT_ARENA_LOCAL_SESSION,
  type ArenaLocalSession,
} from '../model/index.js';

function createSessionStoragePort(): StoragePort {
  return {
    getItem: async (k) =>
      typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(k) : null,
    setItem: async (k, v) => {
      if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(k, v);
    },
    removeItem: async (k) => {
      if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(k);
    },
    clear: async () => {
      if (typeof sessionStorage !== 'undefined') sessionStorage.clear();
    },
  };
}

let customPort: StoragePort | null = null;

function resolveStorage(): VersionedStorage<ArenaLocalSession> {
  const g = globalThis as { readonly __FAS_ARENA_E2E_CHANNEL__?: string };
  const useSession = import.meta.env.DEV && Boolean(g.__FAS_ARENA_E2E_CHANNEL__);
  const port = customPort ?? (useSession ? createSessionStoragePort() : createCapacitorStorage());
  return createVersionedStorage({
    key: ARENA_STORAGE_KEY,
    currentVersion: ARENA_STORAGE_VERSION,
    schema: arenaLocalSessionSchema,
    defaultData: DEFAULT_ARENA_LOCAL_SESSION,
    storage: port,
  });
}

export function setArenaStoragePort(port: StoragePort): void {
  customPort = port;
}

export async function loadArenaSession(): Promise<ArenaLocalSession> {
  return resolveStorage().load();
}

export async function saveArenaSession(session: ArenaLocalSession): Promise<void> {
  await resolveStorage().save(session);
}

export async function updateArenaSession(
  patch: Partial<ArenaLocalSession>,
): Promise<ArenaLocalSession> {
  const store = resolveStorage();
  const next = { ...(await store.load()), ...patch };
  await store.save(next);
  return next;
}

export async function clearArenaSession(): Promise<void> {
  await resolveStorage().save(DEFAULT_ARENA_LOCAL_SESSION);
}
