import type { ReactNode } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { useTranslation } from 'react-i18next';
import type { AdventureDefeatReason } from '../services/applyLevelResultTypes.js';
import { DefeatActions, VictoryActions } from './ResultDialogActions.js';
import { DefeatBody, ResultStars, VictoryBody } from './ResultDialogViews.js';

export interface ResultDialogProps {
  readonly open: boolean;
  readonly isVictory: boolean;
  readonly starsEarned: number;
  readonly xpGained: number;
  readonly coinsGained: number;
  readonly defeatReason?: AdventureDefeatReason;
  readonly consumesLife: boolean;
  readonly isTutorial?: boolean;
  readonly hasNextLevel?: boolean;
  readonly animatedStars?: number;
  readonly animatedXp?: number;
  readonly animatedCoins?: number;
  readonly winStreak?: number;
  readonly onSkip?: () => void;
  readonly onContinue: () => void;
  readonly onReplay: () => void;
  readonly onNextLevel?: () => void;
}

const paperSx = { borderRadius: 3, p: 2, textAlign: 'center' as const };

function ResultContent({
  isVictory,
  stars,
  xp,
  coins,
  winStreak,
  reason,
  showLifeLoss,
}: {
  readonly isVictory: boolean;
  readonly stars: number;
  readonly xp: number;
  readonly coins: number;
  readonly winStreak?: number;
  readonly reason?: AdventureDefeatReason;
  readonly showLifeLoss: boolean;
}): ReactNode {
  if (isVictory) {
    return (
      <>
        <ResultStars stars={stars} />
        <VictoryBody xp={xp} coins={coins} winStreak={winStreak} />
      </>
    );
  }
  return <DefeatBody reason={reason} showLifeLoss={showLifeLoss} />;
}

function getDisplayValues(props: ResultDialogProps) {
  return {
    stars: props.animatedStars ?? props.starsEarned,
    xp: props.animatedXp ?? props.xpGained,
    coins: props.animatedCoins ?? props.coinsGained,
  };
}

function ResultDialogActionsView(props: ResultDialogProps): ReactNode {
  return (
    <DialogActions sx={{ pb: 1, pt: 1 }}>
      {props.isVictory ? (
        <VictoryActions {...props} />
      ) : (
        <DefeatActions onContinue={props.onContinue} onReplay={props.onReplay} />
      )}
    </DialogActions>
  );
}

export function ResultDialog(props: ResultDialogProps): ReactNode {
  const { open, isVictory, defeatReason, consumesLife, isTutorial, onSkip } = props;
  const { t } = useTranslation();
  const showLifeLoss = Boolean(consumesLife && !isTutorial);
  const { stars, xp, coins } = getDisplayValues(props);

  return (
    <Dialog
      open={open}
      maxWidth="xs"
      fullWidth
      data-testid="result-dialog"
      PaperProps={{ sx: paperSx, onClick: onSkip }}
    >
      <DialogTitle sx={{ fontWeight: 800, fontSize: '1.5rem', pb: 0 }}>
        {isVictory ? t('adventure.result.victoryTitle') : t('adventure.result.defeatTitle')}
      </DialogTitle>
      <DialogContent sx={{ py: 1 }}>
        <ResultContent
          isVictory={isVictory}
          stars={stars}
          xp={xp}
          coins={coins}
          winStreak={props.winStreak}
          reason={defeatReason}
          showLifeLoss={showLifeLoss}
        />
      </DialogContent>
      <ResultDialogActionsView {...props} />
    </Dialog>
  );
}
