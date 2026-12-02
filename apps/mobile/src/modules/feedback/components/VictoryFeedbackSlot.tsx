import type { ReactNode } from 'react';
import type { FeedbackSentiment } from '../config/feedbackConfig.js';
import type { FeedbackContextInput } from '../services/index.js';
import { FeedbackSheet } from './FeedbackSheet.js';
import { SentimentRow } from './SentimentRow.js';

export interface VictoryFeedbackSlotProps {
  readonly visible: boolean;
  readonly submitted: boolean;
  readonly onSelect: (sentiment: FeedbackSentiment) => void;
}

export function VictoryFeedbackSlot({
  visible,
  submitted,
  onSelect,
}: VictoryFeedbackSlotProps): ReactNode {
  if (!visible) return null;
  return <SentimentRow onSelect={onSelect} submitted={submitted} compact />;
}

export interface VictoryFeedbackSheetProps {
  readonly open: boolean;
  readonly sentiment: FeedbackSentiment | null;
  readonly contextInput: FeedbackContextInput;
  readonly onClose: () => void;
  readonly onSubmitted?: () => void;
}

export function VictoryFeedbackSheet({
  open,
  sentiment,
  contextInput,
  onClose,
  onSubmitted,
}: VictoryFeedbackSheetProps): ReactNode {
  return (
    <FeedbackSheet
      open={open}
      trigger="bossSurvey"
      kind="survey"
      initialSentiment={sentiment}
      contextInput={contextInput}
      onClose={onClose}
      onSubmitted={onSubmitted}
    />
  );
}
