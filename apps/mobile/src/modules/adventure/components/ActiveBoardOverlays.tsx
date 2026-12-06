import type { ReactNode } from 'react';
import { AbandonDialog } from './AbandonDialog.js';
import type { ActiveGameBoardProps } from './ActiveGameBoard.js';
import { CoachWelcomeOverlay } from './CoachWelcomeOverlay/index.js';
import { InGameBonusBar } from './InGameBonusBar.js';
import { NewRuleSheet } from './NewRuleSheet/index.js';
import { OpponentIntroCard } from './OpponentIntroCard.js';
import type { useActiveGameBoard } from './useActiveGameBoard.js';

export function ActiveBonusBar({
  game,
}: {
  readonly game: ReturnType<typeof useActiveGameBoard>;
}): ReactNode {
  return (
    <InGameBonusBar
      session={game.session}
      isLockSelecting={game.bonuses.isLockSelecting}
      pendingLockPoint={game.bonuses.pendingLockPoint}
      onStartLock={game.bonuses.startLock}
      onConfirmLock={game.bonuses.confirmLock}
      onCancelLock={game.bonuses.cancelLock}
      onHintTriggered={game.bonuses.setBonusHintPoint}
      onHourglassTriggered={game.bonuses.triggerHourglass}
    />
  );
}

export function ActiveBoardOverlays({
  props,
  game,
}: {
  readonly props: ActiveGameBoardProps;
  readonly game: ReturnType<typeof useActiveGameBoard>;
}): ReactNode {
  return (
    <>
      <CoachWelcomeOverlay
        open={game.coachWelcome.isOpen}
        onComplete={game.coachWelcome.complete}
      />
      <NewRuleSheet
        variants={game.guides.newRule.activeVariants}
        open={game.guides.newRule.isOpen}
        onConfirm={game.guides.newRule.dismiss}
      />
      <OpponentIntroCard
        open={game.opponentIntro.isVisible}
        onDismiss={game.opponentIntro.dismiss}
      />
      <AbandonDialog
        open={props.showAbandonDialog}
        consumesLife={props.level.consumesLife}
        onCancel={props.onCancelAbandon}
        onConfirm={() => props.onAbandonConfirm(game.session.state)}
      />
    </>
  );
}
