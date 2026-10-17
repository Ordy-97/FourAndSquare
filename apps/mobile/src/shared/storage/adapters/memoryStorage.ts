import type { StoragePort } from '../types.js';

export function createMemoryStorage(initialData: Record<string, string> = {}): StoragePort {
  const memory = new Map<string, string>(Object.entries(initialData));

  return {
    getItem(key: string): Promise<string | null> {
      return Promise.resolve(memory.get(key) ?? null);
    },
    setItem(key: string, value: string): Promise<void> {
      memory.set(key, value);
      return Promise.resolve();
    },
    removeItem(key: string): Promise<void> {
      memory.delete(key);
      return Promise.resolve();
    },
    clear(): Promise<void> {
      memory.clear();
      return Promise.resolve();
    },
  };
}
