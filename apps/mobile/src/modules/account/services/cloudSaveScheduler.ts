import { CLOUD_SAVE_DEBOUNCE_MS, CLOUD_SAVE_MIN_INTERVAL_MS } from '../config/accountConfig.js';

export interface CloudSaveSchedulerDeps {
  readonly isOnline: () => boolean;
  readonly nowMs: () => number;
  readonly onFlush: () => Promise<boolean>;
}

export interface CloudSaveScheduler {
  notifyDirty(): void;
  flushOnBackground(): Promise<void>;
  notifyOnline(): Promise<void>;
  dispose(): void;
}

interface SchedulerState {
  dirty: boolean;
  lastAttemptMs: number;
  debounceTimer: ReturnType<typeof setTimeout> | null;
  inFlight: boolean;
}

function clearTimer(state: SchedulerState): void {
  if (!state.debounceTimer) return;
  clearTimeout(state.debounceTimer);
  state.debounceTimer = null;
}

async function runFlush(
  state: SchedulerState,
  deps: CloudSaveSchedulerDeps,
  ignoreInterval: boolean,
): Promise<void> {
  if (!state.dirty || state.inFlight || !deps.isOnline()) return;
  const elapsed = deps.nowMs() - state.lastAttemptMs;
  if (!ignoreInterval && state.lastAttemptMs > 0 && elapsed < CLOUD_SAVE_MIN_INTERVAL_MS) {
    clearTimer(state);
    state.debounceTimer = setTimeout(
      () => void runFlush(state, deps, false),
      CLOUD_SAVE_MIN_INTERVAL_MS - elapsed,
    );
    return;
  }
  clearTimer(state);
  state.inFlight = true;
  state.lastAttemptMs = deps.nowMs();
  try {
    if (await deps.onFlush()) state.dirty = false;
  } finally {
    state.inFlight = false;
  }
}

export function createCloudSaveScheduler(deps: CloudSaveSchedulerDeps): CloudSaveScheduler {
  const state: SchedulerState = {
    dirty: false,
    lastAttemptMs: 0,
    debounceTimer: null,
    inFlight: false,
  };
  return {
    notifyDirty() {
      state.dirty = true;
      clearTimer(state);
      state.debounceTimer = setTimeout(
        () => void runFlush(state, deps, false),
        CLOUD_SAVE_DEBOUNCE_MS,
      );
    },
    async flushOnBackground() {
      await runFlush(state, deps, false);
    },
    async notifyOnline() {
      await runFlush(state, deps, true);
    },
    dispose() {
      clearTimer(state);
      state.dirty = false;
    },
  };
}
