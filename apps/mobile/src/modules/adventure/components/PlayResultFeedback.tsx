import { useMemo, type ReactNode } from 'react';
import {
  DifficultyChip,
  VictoryFeedbackSheet,
  VictoryFeedbackSlot,
  useFeedbackPrompt,
  type FeedbackContextInput,
} from '../../feedback/index.js';
import type { AdventureLevel } from '../model/types.js';
import { getLevelStats } from '../storage/index.js';

export interface PlayResultFeedbackInput {
  readonly level: AdventureLevel;
  readonly isDialogOpen: boolean;
  readonly isVictory: boolean;
  readonly isCelebrateDone: boolean;
  readonly starsEarned: number;
}

function useLevelFeedbackContext(
  level: AdventureLevel,
  consecutiveFailures: number,
  bestStars: number,
  starsEarned: number,
): FeedbackContextInput {
  return useMemo<FeedbackContextInput>(
    () => ({
      screen: 'adventure_play',
      levelId: level.id,
      chapterId: level.chapterId,
      iaLevel: level.config.iaLevel,
      aiStyle: level.config.aiStyle,
      consecutiveFailures,
      levelStars: Math.max(bestStars, starsEarned),
    }),
    [
      level.id,
      level.chapterId,
      level.config.iaLevel,
      level.config.aiStyle,
      consecutiveFailures,
      bestStars,
      starsEarned,
    ],
  );
}

function renderSlot(isVictory: boolean, prompt: ReturnType<typeof useFeedbackPrompt>): ReactNode {
  if (isVictory) {
    return (
      <VictoryFeedbackSlot
        visible={prompt.showSentimentRow}
        submitted={prompt.sentimentSubmitted}
        onSelect={prompt.selectSentiment}
      />
    );
  }
  if (!prompt.showDifficultyChip) return null;
  return <DifficultyChip reported={prompt.difficultyReported} onReport={prompt.reportDifficulty} />;
}

export function usePlayResultFeedback(input: PlayResultFeedbackInput) {
  const { level, isDialogOpen, isVictory, isCelebrateDone, starsEarned } = input;
  const stats = getLevelStats(level.id);
  const contextInput = useLevelFeedbackContext(
    level,
    stats.consecutiveFailures,
    stats.bestStars,
    starsEarned,
  );

  const prompt = useFeedbackPrompt({
    surface: isVictory ? 'victoryModal' : 'defeatModal',
    enabled: isVictory ? isDialogOpen && isCelebrateDone : isDialogOpen,
    isVictory,
    contextInput,
    levelNumber: level.number,
    pacing: level.pacing,
    consecutiveFailures: stats.consecutiveFailures,
  });

  const sheetNode: ReactNode = isVictory ? (
    <VictoryFeedbackSheet
      open={prompt.sheetOpen}
      sentiment={prompt.sheetSentiment}
      contextInput={contextInput}
      onClose={() => prompt.setSheetOpen(false)}
      onSubmitted={prompt.markSubmitted}
    />
  ) : null;

  return {
    feedbackSlot: renderSlot(isVictory, prompt),
    sheetNode,
    isSheetOpen: prompt.sheetOpen,
    dismissIfIgnored: prompt.dismissIfIgnored,
  };
}
