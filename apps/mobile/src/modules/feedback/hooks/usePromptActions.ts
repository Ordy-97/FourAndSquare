import { useCallback } from 'react';
import { FEEDBACK_CONFIG, type FeedbackSentiment } from '../config/feedbackConfig.js';
import {
  buildFeedbackContext,
  getStoreReviewPort,
  submitFeedbackEntry,
  trackFeedbackDismissed,
  type FeedbackContextInput,
} from '../services/index.js';
import { markSurveyDismissed } from '../storage/index.js';

export interface PromptActionSetters {
  readonly interactedRef: { current: boolean };
  readonly setSentimentSubmitted: (v: boolean) => void;
  readonly setSheetSentiment: (s: FeedbackSentiment | null) => void;
  readonly setSheetOpen: (v: boolean) => void;
  readonly setDifficultyReported: (v: boolean) => void;
}

function sendPositiveSurvey(contextInput: FeedbackContextInput): void {
  void submitFeedbackEntry({
    trigger: 'bossSurvey',
    kind: 'survey',
    sentiment: 'positive',
    categories: [],
    message: null,
    context: buildFeedbackContext(contextInput),
  });
  void getStoreReviewPort().request();
}

function sendDifficultyReport(contextInput: FeedbackContextInput): void {
  void submitFeedbackEntry({
    trigger: 'difficulty',
    kind: 'difficulty',
    sentiment: null,
    categories: [FEEDBACK_CONFIG.difficultyCategory],
    message: null,
    context: buildFeedbackContext(contextInput),
  });
}

export function usePromptActions(
  contextInput: FeedbackContextInput,
  showSentimentRow: boolean,
  difficultyReported: boolean,
  setters: PromptActionSetters,
) {
  const {
    interactedRef,
    setSentimentSubmitted,
    setSheetSentiment,
    setSheetOpen,
    setDifficultyReported,
  } = setters;

  const selectSentiment = useCallback(
    (sentiment: FeedbackSentiment) => {
      interactedRef.current = true;
      if (sentiment !== 'positive') {
        setSheetSentiment(sentiment);
        setSheetOpen(true);
        return;
      }
      setSentimentSubmitted(true);
      sendPositiveSurvey(contextInput);
    },
    [contextInput, interactedRef, setSentimentSubmitted, setSheetOpen, setSheetSentiment],
  );

  const dismissIfIgnored = useCallback(() => {
    if (!showSentimentRow || interactedRef.current) return;
    interactedRef.current = true;
    void markSurveyDismissed(Date.now());
    trackFeedbackDismissed({ trigger: 'bossSurvey', levelId: contextInput.levelId });
  }, [showSentimentRow, interactedRef, contextInput.levelId]);

  const reportDifficulty = useCallback(() => {
    if (difficultyReported) return;
    setDifficultyReported(true);
    sendDifficultyReport(contextInput);
  }, [difficultyReported, setDifficultyReported, contextInput]);

  return { selectSentiment, dismissIfIgnored, reportDifficulty };
}
