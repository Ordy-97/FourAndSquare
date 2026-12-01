import { useCallback, useEffect, useRef, useState } from 'react';
import {
  hasPromptShownInSession,
  recordSessionPrompt,
} from '../../../shared/lib/sessionPromptArbiter.js';
import type { FeedbackSentiment } from '../config/feedbackConfig.js';
import { findEligibleFeedbackTrigger } from '../config/feedbackTriggers.js';
import type { FeedbackSurface, FeedbackTriggerContext } from '../model/index.js';
import { trackFeedbackPrompted, type FeedbackContextInput } from '../services/index.js';
import { loadFeedbackState, markSurveyPrompted } from '../storage/index.js';
import { usePromptActions } from './usePromptActions.js';

export interface UseFeedbackPromptOptions {
  readonly surface: FeedbackSurface;
  readonly enabled: boolean;
  readonly isVictory: boolean;
  readonly contextInput: FeedbackContextInput;
  readonly levelNumber?: number;
  readonly pacing?: string;
  readonly consecutiveFailures?: number;
}

function buildTriggerContext(options: UseFeedbackPromptOptions): FeedbackTriggerContext {
  return {
    surface: options.surface,
    isVictory: options.isVictory,
    levelId: options.contextInput.levelId,
    levelNumber: options.levelNumber,
    pacing: options.pacing,
    consecutiveFailures: options.consecutiveFailures,
    nowMs: Date.now(),
    otherPromptShownInSession: hasPromptShownInSession('bossSurvey'),
  };
}

function usePromptEvaluation(
  options: UseFeedbackPromptOptions,
  onBossSurvey: () => void,
  onDifficulty: () => void,
  onReset: () => void,
) {
  const evaluatedRef = useRef(false);
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const key = `${options.enabled}:${options.surface}:${options.isVictory}:${options.contextInput.levelId ?? ''}:${options.levelNumber ?? 0}:${options.consecutiveFailures ?? 0}`;

  useEffect(() => {
    if (!optionsRef.current.enabled) {
      evaluatedRef.current = false;
      onReset();
      return;
    }
    if (evaluatedRef.current) return;
    evaluatedRef.current = true;
    let cancelled = false;
    void loadFeedbackState().then((state) => {
      if (cancelled) return;
      const trigger = findEligibleFeedbackTrigger(buildTriggerContext(optionsRef.current), state);
      if (trigger?.id === 'bossSurvey') onBossSurvey();
      else if (trigger?.id === 'difficulty') onDifficulty();
    });
    return () => {
      cancelled = true;
    };
  }, [key, onBossSurvey, onDifficulty, onReset]);
}

function usePromptUiState(levelId?: string) {
  const [showSentimentRow, setShowSentimentRow] = useState(false);
  const [sentimentSubmitted, setSentimentSubmitted] = useState(false);
  const [showDifficultyChip, setShowDifficultyChip] = useState(false);
  const [difficultyReported, setDifficultyReported] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetSentiment, setSheetSentiment] = useState<FeedbackSentiment | null>(null);
  const interactedRef = useRef(false);

  const onBossSurvey = useCallback(() => {
    setShowSentimentRow(true);
    recordSessionPrompt('bossSurvey');
    void markSurveyPrompted(Date.now());
    trackFeedbackPrompted({ trigger: 'bossSurvey', levelId });
  }, [levelId]);

  const onDifficulty = useCallback(() => setShowDifficultyChip(true), []);
  const onReset = useCallback(() => {
    interactedRef.current = false;
    setShowSentimentRow(false);
    setSentimentSubmitted(false);
    setShowDifficultyChip(false);
    setDifficultyReported(false);
    setSheetOpen(false);
    setSheetSentiment(null);
  }, []);

  return {
    showSentimentRow,
    sentimentSubmitted,
    setSentimentSubmitted,
    showDifficultyChip,
    difficultyReported,
    setDifficultyReported,
    sheetOpen,
    setSheetOpen,
    sheetSentiment,
    setSheetSentiment,
    interactedRef,
    onBossSurvey,
    onDifficulty,
    onReset,
  };
}

export function useFeedbackPrompt(options: UseFeedbackPromptOptions) {
  const ui = usePromptUiState(options.contextInput.levelId);
  usePromptEvaluation(options, ui.onBossSurvey, ui.onDifficulty, ui.onReset);
  const actions = usePromptActions(
    options.contextInput,
    ui.showSentimentRow,
    ui.difficultyReported,
    {
      interactedRef: ui.interactedRef,
      setSentimentSubmitted: ui.setSentimentSubmitted,
      setSheetSentiment: ui.setSheetSentiment,
      setSheetOpen: ui.setSheetOpen,
      setDifficultyReported: ui.setDifficultyReported,
    },
  );

  const markSubmitted = useCallback(() => {
    ui.setSentimentSubmitted(true);
  }, [ui.setSentimentSubmitted]);

  return {
    showSentimentRow: ui.showSentimentRow,
    sentimentSubmitted: ui.sentimentSubmitted,
    showDifficultyChip: ui.showDifficultyChip,
    difficultyReported: ui.difficultyReported,
    sheetOpen: ui.sheetOpen,
    setSheetOpen: ui.setSheetOpen,
    sheetSentiment: ui.sheetSentiment,
    markSubmitted,
    ...actions,
  };
}
