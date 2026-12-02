import { beforeEach, describe, expect, it } from 'vitest';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { FEEDBACK_CONFIG, FEEDBACK_STORAGE_KEY } from '../config/feedbackConfig.js';
import { DEFAULT_FEEDBACK_STATE, type FeedbackEntry } from '../model/index.js';
import {
  dequeueFeedbackEntry,
  enqueueFeedbackEntry,
  loadFeedbackState,
  markDifficultyLevelReported,
  markFeedbackSubmitted,
  markSurveyDismissed,
  markSurveyPrompted,
  resetFeedbackStorageForTests,
  saveFeedbackState,
} from './feedbackStorage.js';

function makeEntry(index: number): FeedbackEntry {
  return {
    clientId: `client-${index}`,
    deviceId: 'device-1',
    kind: 'manual',
    sentiment: 'neutral',
    categories: ['idea'],
    message: `Feedback ${index}`,
    context: {
      screen: 'settings',
      appVersion: '1.0.0',
      platform: 'web',
      language: 'fr',
      theme: 'light',
    },
    appVersion: '1.0.0',
    createdAt: '2026-12-01T12:00:00.000Z',
  };
}

describe('feedbackStorage', () => {
  let storage: ReturnType<typeof createMemoryStorage>;

  beforeEach(() => {
    storage = createMemoryStorage();
    resetFeedbackStorageForTests(storage);
  });

  it('loads default state when storage is empty', async () => {
    const state = await loadFeedbackState();
    expect(state).toEqual(DEFAULT_FEEDBACK_STATE);
  });

  it('falls back safely when JSON is corrupted, invalid, or has a future version', async () => {
    await storage.setItem(FEEDBACK_STORAGE_KEY, '{corrupted-json');
    expect(await loadFeedbackState()).toEqual(DEFAULT_FEEDBACK_STATE);

    await storage.setItem(
      FEEDBACK_STORAGE_KEY,
      JSON.stringify({ version: 1, data: { surveyPromptCount: -5 } }),
    );
    expect(await loadFeedbackState()).toEqual(DEFAULT_FEEDBACK_STATE);

    await storage.setItem(
      FEEDBACK_STORAGE_KEY,
      JSON.stringify({ version: 99, data: DEFAULT_FEEDBACK_STATE }),
    );
    expect(await loadFeedbackState()).toEqual(DEFAULT_FEEDBACK_STATE);
  });

  it('persists prompt, dismissal, submission, and difficulty markers', async () => {
    await markSurveyPrompted(1000);
    await markSurveyDismissed(2000);
    await markFeedbackSubmitted();
    await markDifficultyLevelReported('level-6');
    await markDifficultyLevelReported('level-6');

    const loaded = await loadFeedbackState();
    expect(loaded).toEqual({
      surveyPromptCount: 1,
      dismissCount: 1,
      lastPromptedAt: 2000,
      submitted: true,
      difficultyLevelsReported: ['level-6'],
      queue: [],
    });
  });

  it('caps offline queue to queueMaxSize by dropping oldest entries and deduplicating clientId', async () => {
    await saveFeedbackState(DEFAULT_FEEDBACK_STATE);
    for (let i = 1; i <= FEEDBACK_CONFIG.queueMaxSize + 3; i += 1) {
      await enqueueFeedbackEntry(makeEntry(i));
    }
    const afterCap = await loadFeedbackState();
    expect(afterCap.queue).toHaveLength(FEEDBACK_CONFIG.queueMaxSize);
    expect(afterCap.queue[0]?.clientId).toBe('client-4');
    expect(afterCap.queue[afterCap.queue.length - 1]?.clientId).toBe('client-23');

    await dequeueFeedbackEntry('client-4');
    const afterDequeue = await loadFeedbackState();
    expect(afterDequeue.queue).toHaveLength(FEEDBACK_CONFIG.queueMaxSize - 1);
    expect(afterDequeue.queue.some((e) => e.clientId === 'client-4')).toBe(false);
  });
});
