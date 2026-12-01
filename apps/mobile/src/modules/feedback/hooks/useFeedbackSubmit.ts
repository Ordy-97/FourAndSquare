import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FEEDBACK_CONFIG,
  type FeedbackCategory,
  type FeedbackKind,
  type FeedbackSentiment,
} from '../config/feedbackConfig.js';
import type { FeedbackTriggerId } from '../model/index.js';
import {
  buildFeedbackContext,
  submitFeedbackEntry,
  type FeedbackContextInput,
} from '../services/index.js';

export type FeedbackSubmitStatus = 'idle' | 'submitting' | 'sent' | 'queued' | 'error';

export interface UseFeedbackSubmitOptions {
  readonly open: boolean;
  readonly trigger: FeedbackTriggerId;
  readonly kind: FeedbackKind;
  readonly initialSentiment?: FeedbackSentiment | null;
  readonly contextInput: FeedbackContextInput;
  readonly onClose: () => void;
  readonly onSubmitted?: () => void;
}

function useAutoCloseTimer(open: boolean, reset: () => void) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearTimer = useCallback(() => {
    if (!timerRef.current) return;
    clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);
  const scheduleClose = useCallback(
    (onClose: () => void) => {
      clearTimer();
      timerRef.current = setTimeout(() => onClose(), FEEDBACK_CONFIG.autoCloseDelayMs);
    },
    [clearTimer],
  );
  useEffect(() => {
    if (!open) return clearTimer;
    clearTimer();
    reset();
    return clearTimer;
  }, [open, clearTimer, reset]);
  return scheduleClose;
}

function isSubmittable(
  categories: readonly FeedbackCategory[],
  message: string,
  status: FeedbackSubmitStatus,
): boolean {
  const hasContent = categories.length > 0 || message.trim().length > 0;
  return hasContent && status !== 'submitting' && status !== 'sent' && status !== 'queued';
}

function useSubmitFields(initialSentiment: FeedbackSentiment | null) {
  const [sentiment, setSentiment] = useState<FeedbackSentiment | null>(initialSentiment);
  const [categories, setCategories] = useState<readonly FeedbackCategory[]>([]);
  const [message, setMessageState] = useState('');
  const [status, setStatus] = useState<FeedbackSubmitStatus>('idle');

  const reset = useCallback(() => {
    setSentiment(initialSentiment);
    setCategories([]);
    setMessageState('');
    setStatus('idle');
  }, [initialSentiment]);

  const toggleCategory = useCallback((cat: FeedbackCategory) => {
    setCategories((prev) => (prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]));
  }, []);

  const setMessage = useCallback(
    (val: string) => setMessageState(val.slice(0, FEEDBACK_CONFIG.messageMaxLength)),
    [],
  );

  return {
    sentiment,
    setSentiment,
    categories,
    toggleCategory,
    message,
    setMessage,
    status,
    setStatus,
    reset,
  };
}

async function runSubmit(
  options: UseFeedbackSubmitOptions,
  f: ReturnType<typeof useSubmitFields>,
  scheduleClose: (onClose: () => void) => void,
) {
  f.setStatus('submitting');
  try {
    const context = buildFeedbackContext(options.contextInput);
    const out = await submitFeedbackEntry({
      trigger: options.trigger,
      kind: options.kind,
      sentiment: f.sentiment,
      categories: f.categories,
      message: f.message,
      context,
    });
    f.setStatus(out.status);
    options.onSubmitted?.();
    scheduleClose(options.onClose);
  } catch {
    f.setStatus('error');
  }
}

export function useFeedbackSubmit(options: UseFeedbackSubmitOptions) {
  const f = useSubmitFields(options.initialSentiment ?? null);
  const scheduleClose = useAutoCloseTimer(options.open, f.reset);
  const canSubmit = isSubmittable(f.categories, f.message, f.status);
  const submit = useCallback(async () => {
    if (canSubmit) await runSubmit(options, f, scheduleClose);
  }, [canSubmit, options, f, scheduleClose]);

  return {
    sentiment: f.sentiment,
    setSentiment: f.setSentiment,
    categories: f.categories,
    toggleCategory: f.toggleCategory,
    message: f.message,
    setMessage: f.setMessage,
    status: f.status,
    canSubmit,
    submit,
  };
}
