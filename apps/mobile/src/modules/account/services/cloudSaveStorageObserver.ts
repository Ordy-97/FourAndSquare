import { TRANSFERABLE_STORAGE_KEYS } from '../../save-transfer/index.js';
import type { CloudSaveScheduler } from './cloudSaveScheduler.js';

const TRANSFERABLE_KEY_SET = new Set<string>(TRANSFERABLE_STORAGE_KEYS);

export function attachCloudSaveListeners(scheduler: CloudSaveScheduler): () => void {
  if (typeof window === 'undefined') return () => undefined;

  const originalSetItem = window.localStorage.setItem.bind(window.localStorage);
  window.localStorage.setItem = (key: string, value: string) => {
    originalSetItem(key, value);
    if (TRANSFERABLE_KEY_SET.has(key)) {
      scheduler.notifyDirty();
    }
  };

  const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      void scheduler.flushOnBackground();
    }
  };
  const onOnline = () => {
    void scheduler.notifyOnline();
  };

  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('online', onOnline);

  return () => {
    window.localStorage.setItem = originalSetItem;
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('online', onOnline);
    scheduler.dispose();
  };
}
