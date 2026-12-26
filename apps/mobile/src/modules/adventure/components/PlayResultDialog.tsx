import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import type { useAdventurePlayLoop } from '../hooks/useAdventurePlayLoop.js';
import type { useResultSequence } from '../hooks/useResultSequence.js';
import type { AdventureLevel } from '../model/types.js';
import { useEconomy } from '../../economy/index.js';
import { useOnlineReminderSlot } from './OnlineChallengePrompt.js';
import { usePlayResultFeedback } from './PlayResultFeedback.js';
import {
  NON_DIALOG_PHASES,
  buildResultDialogProps,
  usePlayResultDialogHandlers,
  useResultModalAudioLifecycle,
} from './playResultDialogHelpers.js';
import { ResultDialog } from './ResultDialog.js';
import { useVictorySanctuarySummary } from './VictoryModal/VictorySanctuaryCard.js';

interface PlayResultDialogProps {
  readonly loop: ReturnType<typeof useAdventurePlayLoop>;
  readonly level: AdventureLevel;
  readonly sequence: ReturnType<typeof useResultSequence>;
  readonly onExit: () => void;
}

function useDialogSlots(
  props: PlayResultDialogProps,
  isDialogOpen: boolean,
  isArenaUnlocked: boolean,
  navigate: ReturnType<typeof useNavigate>,
) {
  const res = props.loop.playResult;
  const isVictory = Boolean(res?.isVictory);
  const starsEarned = res?.starsEarned ?? 0;
  const feedback = usePlayResultFeedback({
    level: props.level,
    isDialogOpen,
    isVictory,
    isCelebrateDone: props.sequence.phase === 'ready',
    starsEarned,
  });
  const onlineSlot = useOnlineReminderSlot({
    isDialogOpen,
    phase: props.sequence.phase,
    isVictory,
    starsEarned,
    levelNumber: props.level.number,
    isArenaUnlocked,
    suppress: props.level.pacing === 'boss',
    onGoOnline: (tab) => {
      props.sequence.reset();
      void navigate(tab === 'arena' ? '/online?tab=arena' : '/online?tab=friendly');
    },
  });
  return { feedback, onlineSlot, isVictory };
}

export function PlayResultDialog(props: PlayResultDialogProps): ReactNode {
  const navigate = useNavigate();
  const { isShopUnlocked, isArenaUnlocked } = useEconomy();
  const { loop, level, sequence, onExit } = props;
  const isDialogOpen =
    Boolean(loop.playResult) && !loop.isResultDismissed && !NON_DIALOG_PHASES.has(sequence.phase);
  const { feedback, onlineSlot, isVictory } = useDialogSlots(
    props,
    isDialogOpen,
    isArenaUnlocked,
    navigate,
  );
  const handlers = usePlayResultDialogHandlers({
    loop,
    sequence,
    levelId: level.id,
    onExit,
    feedback,
    hasOtherOverlay: Boolean(onlineSlot),
  });
  useResultModalAudioLifecycle(isDialogOpen, isVictory);
  const sanctuarySummary = useVictorySanctuarySummary(
    level.chapterId,
    loop.playResult?.stonesGained,
  );
  const go = (path: string) => {
    feedback.dismissIfIgnored();
    sequence.reset();
    void navigate(path);
  };
  const dialogProps = buildResultDialogProps(props, handlers, {
    onOpenShop: () => go('/shop'),
    onOpenRewards: () => go('/rewards'),
    chestSummary: loop.rewardsOutcome?.chestSummary ?? null,
    completedQuestIds: loop.rewardsOutcome?.completedQuestIds ?? [],
    isShopUnlocked,
    feedbackSlot: feedback.feedbackSlot ?? onlineSlot,
    disableEscapeOrClose: feedback.isSheetOpen,
    sanctuarySummary,
  });
  return (
    <>
      <ResultDialog open={isDialogOpen} {...dialogProps} />
      {feedback.sheetNode}
    </>
  );
}
