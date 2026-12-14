import type { ReactNode } from 'react';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import { useTranslation } from 'react-i18next';
import { AbandonDialog } from './AbandonDialog.js';
import type { ActiveGameBoardProps } from './ActiveGameBoard.js';
import { CoachWelcomeOverlay } from './CoachWelcomeOverlay/index.js';
import { EndGameBanner } from './EndGameBanner.js';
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
      onStartLock={game.bonuses.startLock}
      onCancelLock={game.bonuses.cancelLock}
      onHintTriggered={game.bonuses.setBonusHintPoint}
      onHourglassTriggered={game.bonuses.triggerHourglass}
      emphasizeLock={game.bonuses.emphasizeLock}
      lockPuzzleStep={game.bonuses.lockPuzzleStep}
    />
  );
}

function LockUndoSnackbar({
  open,
  onUndo,
}: {
  readonly open: boolean;
  readonly onUndo: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Snackbar
      open={open}
      message={t('adventure.bonuses.lockApplied')}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      data-testid="lock-undo-snackbar"
      action={
        <Button
          color="secondary"
          size="small"
          data-testid="lock-undo-btn"
          onClick={onUndo}
          sx={{ fontWeight: 900, textTransform: 'none' }}
        >
          {t('adventure.bonuses.lockCancelBtn')}
        </Button>
      }
    />
  );
}

export function ActiveBoardFooter({
  props,
  game,
}: {
  readonly props: ActiveGameBoardProps;
  readonly game: ReturnType<typeof useActiveGameBoard>;
}): ReactNode {
  const showBanner = Boolean(props.playResult) && props.sequencePhase === 'illuminate';
  if (showBanner && props.playResult) {
    return (
      <EndGameBanner
        isVictory={props.playResult.isVictory}
        defeatReason={props.playResult.defeatReason}
        gameState={game.session.state}
        level={props.level}
      />
    );
  }
  return game.areBonusesEnabled ? <ActiveBonusBar game={game} /> : null;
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
      <LockUndoSnackbar
        open={Boolean(game.bonuses.undoableLockPoint)}
        onUndo={game.bonuses.undoRecentLock}
      />
    </>
  );
}
