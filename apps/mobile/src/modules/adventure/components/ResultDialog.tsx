import { useEffect, useState, type ReactNode } from 'react';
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
  readonly onContinue: () => void;
  readonly onReplay: () => void;
  readonly onNextLevel?: () => void;
}

const paperSx = { borderRadius: 3, p: 2, textAlign: 'center' as const };

function useResultDialogReady(open: boolean): boolean {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!open) {
      setIsReady(false);
      return;
    }
    const timer = setTimeout(() => setIsReady(true), 350);
    return () => clearTimeout(timer);
  }, [open]);

  return isReady;
}

function ResultContent({
  isVictory,
  stars,
  xp,
  coins,
  reason,
  showLifeLoss,
}: {
  readonly isVictory: boolean;
  readonly stars: number;
  readonly xp: number;
  readonly coins: number;
  readonly reason?: AdventureDefeatReason;
  readonly showLifeLoss: boolean;
}): ReactNode {
  if (isVictory) {
    return (
      <>
        <ResultStars stars={stars} />
        <VictoryBody xp={xp} coins={coins} />
      </>
    );
  }
  return <DefeatBody reason={reason} showLifeLoss={showLifeLoss} />;
}

function ResultActions({
  props,
  isReady,
}: {
  readonly props: ResultDialogProps;
  readonly isReady: boolean;
}): ReactNode {
  return (
    <DialogActions sx={{ pb: 1, pt: 1, pointerEvents: isReady ? 'auto' : 'none' }}>
      {props.isVictory ? (
        <VictoryActions {...props} />
      ) : (
        <DefeatActions onContinue={props.onContinue} onReplay={props.onReplay} />
      )}
    </DialogActions>
  );
}

export function ResultDialog(props: ResultDialogProps): ReactNode {
  const {
    open,
    isVictory,
    starsEarned,
    xpGained,
    coinsGained,
    defeatReason,
    consumesLife,
    isTutorial,
  } = props;
  const { t } = useTranslation();
  const showLifeLoss = Boolean(consumesLife && !isTutorial);
  const isReady = useResultDialogReady(open);

  return (
    <Dialog
      open={open}
      maxWidth="xs"
      fullWidth
      data-testid="result-dialog"
      PaperProps={{ sx: paperSx }}
    >
      <DialogTitle sx={{ fontWeight: 800, fontSize: '1.5rem', pb: 0 }}>
        {isVictory ? t('adventure.result.victoryTitle') : t('adventure.result.defeatTitle')}
      </DialogTitle>
      <DialogContent sx={{ py: 1 }}>
        <ResultContent
          isVictory={isVictory}
          stars={starsEarned}
          xp={xpGained}
          coins={coinsGained}
          reason={defeatReason}
          showLifeLoss={showLifeLoss}
        />
      </DialogContent>
      <ResultActions props={props} isReady={isReady} />
    </Dialog>
  );
}
