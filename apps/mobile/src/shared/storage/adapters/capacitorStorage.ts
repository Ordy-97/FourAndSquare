import { Preferences } from '@capacitor/preferences';
import type { StoragePort } from '../types.js';

export function createCapacitorStorage(): StoragePort {
  const fallback = new Map<string, string>();
  const isAvailable = typeof window !== 'undefined';

  return {
    async getItem(key: string): Promise<string | null> {
      if (!isAvailable) return fallback.get(key) ?? null;
      const { value } = await Preferences.get({ key });
      return value;
    },
    async setItem(key: string, value: string): Promise<void> {
      if (!isAvailable) {
        fallback.set(key, value);
        return;
      }
      await Preferences.set({ key, value });
    },
    async removeItem(key: string): Promise<void> {
      if (!isAvailable) {
        fallback.delete(key);
        return;
      }
      await Preferences.remove({ key });
    },
    async clear(): Promise<void> {
      if (!isAvailable) {
        fallback.clear();
        return;
      }
      await Preferences.clear();
    },
  };
}
