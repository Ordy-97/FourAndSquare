import { Preferences } from '@capacitor/preferences';
import type { SupportedStorage } from '@supabase/supabase-js';
import { isNativePlatform } from '../shared/platform/index.js';

function readWebItem(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeWebItem(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota errors
  }
}

function removeWebItem(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

export const supabaseAuthStorage: SupportedStorage = {
  async getItem(key: string): Promise<string | null> {
    if (!isNativePlatform()) return readWebItem(key);
    try {
      const { value } = await Preferences.get({ key });
      return value ?? readWebItem(key);
    } catch {
      return readWebItem(key);
    }
  },
  async setItem(key: string, value: string): Promise<void> {
    if (!isNativePlatform()) {
      writeWebItem(key, value);
      return;
    }
    try {
      await Preferences.set({ key, value });
    } catch {
      writeWebItem(key, value);
    }
  },
  async removeItem(key: string): Promise<void> {
    if (!isNativePlatform()) {
      removeWebItem(key);
      return;
    }
    try {
      await Preferences.remove({ key });
    } catch {
      removeWebItem(key);
    }
  },
};
