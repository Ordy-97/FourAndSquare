import { getOrCreatePushDeviceId } from '../../notifications/index.js';
import {
  FEEDBACK_APP_VERSION,
  type FeedbackCategory,
  type FeedbackKind,
  type FeedbackSentiment,
} from '../config/feedbackConfig.js';
import {
  feedbackEntrySchema,
  type FeedbackContext,
  type FeedbackEntry,
  type FeedbackTriggerId,
} from '../model/index.js';
import {
  dequeueFeedbackEntry,
  enqueueFeedbackEntry,
  loadFeedbackState,
  markDifficultyLevelReported,
  markFeedbackSubmitted,
} from '../storage/index.js';
import { trackFeedbackSubmitted } from './feedbackAnalytics.js';
import { resolveFeedbackTransport } from './feedbackTransportPort.js';

export interface SubmitFeedbackInput {
  readonly trigger: FeedbackTriggerId;
  readonly kind: FeedbackKind;
  readonly sentiment: FeedbackSentiment | null;
  readonly categories: readonly FeedbackCategory[];
  readonly message: string | null;
  readonly context: FeedbackContext;
}

export interface SubmitFeedbackOutcome {
  readonly status: 'sent' | 'queued';
  readonly entry: FeedbackEntry;
}

let activeFlushPromise: Promise<number> | null = null;

function createClientId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `fb-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
}

function isBrowserOnline(): boolean {
  if (typeof navigator === 'undefined') return true;
  return navigator.onLine !== false;
}

function normalizeMessage(message: string | null): string | null {
  if (message === null) return null;
  const trimmed = message.trim();
  return trimmed.length > 0 ? trimmed : null;
}

async function persistSubmissionMarkers(input: SubmitFeedbackInput): Promise<void> {
  if (input.kind === 'difficulty' && input.context.levelId) {
    await markDifficultyLevelReported(input.context.levelId);
    return;
  }
  if (input.kind === 'survey' || input.kind === 'manual') {
    await markFeedbackSubmitted();
  }
}

export async function flushFeedbackQueue(): Promise<number> {
  if (activeFlushPromise) return activeFlushPromise;

  activeFlushPromise = (async () => {
    if (!isBrowserOnline()) return 0;
    const state = await loadFeedbackState();
    if (state.queue.length === 0) return 0;

    const transport = resolveFeedbackTransport();
    let sentCount = 0;

    for (const entry of state.queue) {
      const result = await transport.send(entry);
      if (!result.ok) break;
      await dequeueFeedbackEntry(entry.clientId);
      sentCount += 1;
    }
    return sentCount;
  })().finally(() => {
    activeFlushPromise = null;
  });

  return activeFlushPromise;
}

export async function submitFeedbackEntry(
  input: SubmitFeedbackInput,
): Promise<SubmitFeedbackOutcome> {
  const entry = feedbackEntrySchema.parse({
    clientId: createClientId(),
    deviceId: getOrCreatePushDeviceId(),
    kind: input.kind,
    sentiment: input.sentiment,
    categories: [...new Set(input.categories)],
    message: normalizeMessage(input.message),
    context: input.context,
    appVersion: input.context.appVersion || FEEDBACK_APP_VERSION,
    createdAt: new Date().toISOString(),
  });

  await persistSubmissionMarkers(input);
  trackFeedbackSubmitted({
    trigger: input.trigger,
    levelId: input.context.levelId,
    sentiment: input.sentiment,
  });

  if (!isBrowserOnline()) {
    await enqueueFeedbackEntry(entry);
    return { status: 'queued', entry };
  }

  const result = await resolveFeedbackTransport().send(entry);
  if (result.ok) {
    return { status: 'sent', entry };
  }

  await enqueueFeedbackEntry(entry);
  return { status: 'queued', entry };
}
