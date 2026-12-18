// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { supabase } from '../../../services/supabaseClient.js';
import { analyticsService } from '../../../services/analyticsService.js';
import { createMemoryStorage } from '../../../shared/storage/index.js';
import { FEEDBACK_CONFIG } from '../config/feedbackConfig.js';
import { loadFeedbackState, resetFeedbackStorageForTests } from '../storage/index.js';
import {
  createInMemoryFeedbackTransport,
  flushFeedbackQueue,
  resetFeedbackTransportPort,
  setFeedbackTransportPort,
  submitFeedbackEntry,
  supabaseFeedbackAdapter,
} from './index.js';

const BASE_CTX = {
  screen: 'adventure_play',
  levelId: 'level-12',
  chapterId: 'chapter-2',
  iaLevel: 5,
  aiStyle: 'blocker',
  consecutiveFailures: 0,
  levelStars: 3,
  appVersion: '1.0.0',
  platform: 'web' as const,
  language: 'fr',
  theme: 'light' as const,
};

describe('feedbackQueueService', () => {
  let transport: ReturnType<typeof createInMemoryFeedbackTransport>;

  beforeEach(() => {
    localStorage.clear();
    resetFeedbackStorageForTests(createMemoryStorage());
    transport = createInMemoryFeedbackTransport();
    setFeedbackTransportPort(transport);
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    resetFeedbackTransportPort();
  });

  it('sends immediately when online and tracks analytics without message text', async () => {
    const trackSpy = vi.spyOn(analyticsService, 'track');
    const outcome = await submitFeedbackEntry({
      trigger: 'manual',
      kind: 'manual',
      sentiment: 'negative',
      categories: ['bug'],
      message: 'Private note that must not go to analytics',
      context: BASE_CTX,
    });

    expect(outcome.status).toBe('sent');
    expect(transport.getEntries()).toHaveLength(1);
    expect(transport.getEntries()[0]?.message).toBe('Private note that must not go to analytics');
    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'feedback_submitted',
      properties: { trigger: 'manual', levelId: 'level-12', sentiment: 'negative' },
    });
  });

  it('queues when offline and flushes once when back online', async () => {
    const onlineSpy = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const outcome = await submitFeedbackEntry({
      trigger: 'difficulty',
      kind: 'difficulty',
      sentiment: null,
      categories: ['tooHard'],
      message: null,
      context: BASE_CTX,
    });

    expect(outcome.status).toBe('queued');
    expect(transport.getEntries()).toHaveLength(0);
    expect((await loadFeedbackState()).queue).toHaveLength(1);

    onlineSpy.mockReturnValue(true);
    const [flushedA, flushedB] = await Promise.all([flushFeedbackQueue(), flushFeedbackQueue()]);
    expect(flushedA).toBe(1);
    expect(flushedB).toBe(1);
    expect(transport.getEntries()).toHaveLength(1);
    expect((await loadFeedbackState()).queue).toHaveLength(0);
  });

  it('queues when transport fails and respects queueMaxSize', async () => {
    transport.setFailureMode(true);
    for (let i = 0; i < FEEDBACK_CONFIG.queueMaxSize + 2; i += 1) {
      await submitFeedbackEntry({
        trigger: 'manual',
        kind: 'manual',
        sentiment: 'neutral',
        categories: ['idea'],
        message: `msg-${i}`,
        context: BASE_CTX,
      });
    }

    const state = await loadFeedbackState();
    expect(state.queue).toHaveLength(FEEDBACK_CONFIG.queueMaxSize);
    expect(state.queue[0]?.message).toBe('msg-2');

    transport.setFailureMode(false);
    const flushed = await flushFeedbackQueue();
    expect(flushed).toBe(FEEDBACK_CONFIG.queueMaxSize);
    expect(transport.getEntries()).toHaveLength(FEEDBACK_CONFIG.queueMaxSize);
  });

  it('treats duplicate clientId (in-memory and Supabase 23505) as success', async () => {
    const entry = (
      await submitFeedbackEntry({
        trigger: 'bossSurvey',
        kind: 'survey',
        sentiment: 'positive',
        categories: [],
        message: null,
        context: BASE_CTX,
      })
    ).entry;

    const dupResult = await transport.send(entry);
    expect(dupResult).toEqual({ ok: true, duplicate: true });
    expect(transport.getEntries()).toHaveLength(1);

    const mockInsert = vi
      .fn()
      .mockResolvedValue({ error: { code: '23505', message: 'duplicate' } });
    vi.spyOn(supabase, 'from').mockReturnValue({
      insert: mockInsert,
    } as unknown as ReturnType<typeof supabase.from>);

    const supaDup = await supabaseFeedbackAdapter.send(entry);
    expect(supaDup).toEqual({ ok: true, duplicate: true });
  });
});
