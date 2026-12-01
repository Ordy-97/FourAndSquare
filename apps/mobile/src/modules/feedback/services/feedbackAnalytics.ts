import { analyticsService } from '../../../services/analyticsService.js';
import type { FeedbackSentiment } from '../config/feedbackConfig.js';
import type { FeedbackTriggerId } from '../model/index.js';

export interface FeedbackAnalyticsPayload {
  readonly trigger: FeedbackTriggerId;
  readonly levelId?: string;
  readonly sentiment?: FeedbackSentiment | null;
}

function buildProperties(payload: FeedbackAnalyticsPayload): Record<string, unknown> {
  return {
    trigger: payload.trigger,
    ...(payload.levelId !== undefined ? { levelId: payload.levelId } : {}),
    ...(payload.sentiment !== undefined ? { sentiment: payload.sentiment } : {}),
  };
}

export function trackFeedbackPrompted(payload: FeedbackAnalyticsPayload): void {
  analyticsService.track({
    eventName: 'feedback_prompted',
    properties: buildProperties(payload),
  });
}

export function trackFeedbackSubmitted(payload: FeedbackAnalyticsPayload): void {
  analyticsService.track({
    eventName: 'feedback_submitted',
    properties: buildProperties(payload),
  });
}

export function trackFeedbackDismissed(payload: FeedbackAnalyticsPayload): void {
  analyticsService.track({
    eventName: 'feedback_dismissed',
    properties: buildProperties(payload),
  });
}
