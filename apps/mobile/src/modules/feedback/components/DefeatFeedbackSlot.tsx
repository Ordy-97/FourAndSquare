import type { ReactNode } from 'react';
import { useFeedbackPrompt } from '../hooks/useFeedbackPrompt.js';
import type { FeedbackContextInput } from '../services/index.js';
import { DifficultyChip } from './DifficultyChip.js';

export interface DefeatFeedbackSlotProps {
  readonly enabled: boolean;
  readonly consecutiveFailures: number;
  readonly contextInput: FeedbackContextInput;
}

export function DefeatFeedbackSlot({
  enabled,
  consecutiveFailures,
  contextInput,
}: DefeatFeedbackSlotProps): ReactNode {
  const prompt = useFeedbackPrompt({
    surface: 'defeatModal',
    enabled,
    isVictory: false,
    consecutiveFailures,
    contextInput,
  });

  if (!prompt.showDifficultyChip) return null;
  return <DifficultyChip reported={prompt.difficultyReported} onReport={prompt.reportDifficulty} />;
}
