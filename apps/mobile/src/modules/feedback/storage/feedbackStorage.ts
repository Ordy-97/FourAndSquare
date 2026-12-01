import {
  createCapacitorStorage,
  createVersionedStorage,
  type StoragePort,
  type VersionedStorage,
} from '../../../shared/storage/index.js';
import {
  FEEDBACK_CONFIG,
  FEEDBACK_SCHEMA_VERSION,
  FEEDBACK_STORAGE_KEY,
} from '../config/feedbackConfig.js';
import {
  DEFAULT_FEEDBACK_STATE,
  feedbackStateSchema,
  type FeedbackEntry,
  type FeedbackState,
} from '../model/index.js';

let activeStorage: VersionedStorage<FeedbackState> = buildStorage(createCapacitorStorage());

function buildStorage(port: StoragePort): VersionedStorage<FeedbackState> {
  return createVersionedStorage<FeedbackState>({
    key: FEEDBACK_STORAGE_KEY,
    storage: port,
    currentVersion: FEEDBACK_SCHEMA_VERSION,
    schema: feedbackStateSchema,
    defaultData: DEFAULT_FEEDBACK_STATE,
  });
}

export function setFeedbackStoragePort(port: StoragePort): void {
  activeStorage = buildStorage(port);
}

export function resetFeedbackStorageForTests(port?: StoragePort): void {
  activeStorage = buildStorage(port ?? createCapacitorStorage());
}

export async function loadFeedbackState(): Promise<FeedbackState> {
  return activeStorage.load();
}

export async function saveFeedbackState(state: FeedbackState): Promise<void> {
  const parsed = feedbackStateSchema.safeParse(state);
  await activeStorage.save(parsed.success ? parsed.data : DEFAULT_FEEDBACK_STATE);
}

export function appendQueueBounded(
  queue: readonly FeedbackEntry[],
  entry: FeedbackEntry,
): readonly FeedbackEntry[] {
  const deduped = queue.filter((item) => item.clientId !== entry.clientId);
  const next = [...deduped, entry];
  if (next.length <= FEEDBACK_CONFIG.queueMaxSize) return next;
  return next.slice(next.length - FEEDBACK_CONFIG.queueMaxSize);
}

async function updateFeedbackState(
  updater: (prev: FeedbackState) => FeedbackState,
): Promise<FeedbackState> {
  const current = await loadFeedbackState();
  const next = updater(current);
  await saveFeedbackState(next);
  return next;
}

export function enqueueFeedbackEntry(entry: FeedbackEntry): Promise<FeedbackState> {
  return updateFeedbackState((prev) => ({
    ...prev,
    queue: appendQueueBounded(prev.queue, entry),
  }));
}

export function dequeueFeedbackEntry(clientId: string): Promise<FeedbackState> {
  return updateFeedbackState((prev) => ({
    ...prev,
    queue: prev.queue.filter((item) => item.clientId !== clientId),
  }));
}

export function markSurveyPrompted(nowMs: number): Promise<FeedbackState> {
  return updateFeedbackState((prev) => ({
    ...prev,
    surveyPromptCount: prev.surveyPromptCount + 1,
    lastPromptedAt: nowMs,
  }));
}

export function markSurveyDismissed(nowMs: number): Promise<FeedbackState> {
  return updateFeedbackState((prev) => ({
    ...prev,
    dismissCount: prev.dismissCount + 1,
    lastPromptedAt: nowMs,
  }));
}

export function markFeedbackSubmitted(): Promise<FeedbackState> {
  return updateFeedbackState((prev) => ({
    ...prev,
    submitted: true,
  }));
}

export function markDifficultyLevelReported(levelId: string): Promise<FeedbackState> {
  return updateFeedbackState((prev) => {
    if (prev.difficultyLevelsReported.includes(levelId)) return prev;
    return {
      ...prev,
      difficultyLevelsReported: [...prev.difficultyLevelsReported, levelId],
    };
  });
}
