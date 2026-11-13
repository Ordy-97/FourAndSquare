import type { ReactNode } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import { useTranslation } from 'react-i18next';
import type { AdventureDefeatReason } from '../services/applyLevelResultTypes.js';
import { DefeatActions } from './ResultDialogActions.js';
import { DefeatBody } from './ResultDialogViews.js';
import { VictoryModal } from './VictoryModal/index.js';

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
  readonly onBackToMap?: () => void;
  readonly onClose?: () => void;
}

const paperSx = { borderRadius: 3, p: 2, textAlign: 'center' as const };

function getDisplayValues(props: ResultDialogProps) {
  return {
    stars: props.animatedStars ?? props.starsEarned,
    xp: props.animatedXp ?? props.xpGained,
    coins: props.animatedCoins ?? props.coinsGained,
  };
}

function DefeatActionsView(props: ResultDialogProps): ReactNode {
  return (
    <DialogActions sx={{ pb: 1, pt: 1 }}>
      <DefeatActions
        onContinue={props.onContinue}
        onReplay={props.onReplay}
        onBackToMap={props.onBackToMap ?? props.onContinue}
      />
    </DialogActions>
  );
}

function ResultCloseButton({ onClose }: { readonly onClose: () => void }): ReactNode {
  const { t } = useTranslation();
  return (
    <IconButton
      aria-label={t('adventure.result.close')}
      data-testid="result-close-button"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      size="small"
      sx={{ position: 'absolute', right: 12, top: 12, color: 'text.secondary' }}
    >
      <CloseIcon fontSize="small" />
    </IconButton>
  );
}

function DefeatDialog(props: ResultDialogProps & { readonly handleClose: () => void }): ReactNode {
  const { open, defeatReason, consumesLife, isTutorial, onSkip, handleClose } = props;
  const { t } = useTranslation();
  const showLifeLoss = Boolean(consumesLife && !isTutorial);

  return (
    <Dialog
      open={open}
      maxWidth="xs"
      fullWidth
      data-testid="result-dialog"
      PaperProps={{ sx: paperSx, onClick: onSkip }}
    >
      <ResultCloseButton onClose={handleClose} />
      <DialogTitle sx={{ fontWeight: 800, fontSize: '1.5rem', pb: 0 }}>
        {t('adventure.result.defeatTitle')}
      </DialogTitle>
      <DialogContent sx={{ py: 1 }}>
        <DefeatBody reason={defeatReason} showLifeLoss={showLifeLoss} />
      </DialogContent>
      <DefeatActionsView {...props} />
    </Dialog>
  );
}

export function ResultDialog(props: ResultDialogProps): ReactNode {
  const { isVictory } = props;
  const { stars, xp, coins } = getDisplayValues(props);
  const handleClose = props.onClose ?? props.onContinue;

  if (isVictory) {
    return (
      <VictoryModal
        open={props.open}
        onClose={handleClose}
        onNextLevel={props.onNextLevel ?? props.onContinue}
        onContinue={props.onContinue}
        onReplay={props.onReplay}
        onSkip={props.onSkip}
        stars={stars}
        streak={props.winStreak}
        xpGained={xp}
        coinsGained={coins}
        hasNextLevel={props.hasNextLevel}
      />
    );
  }

  return <DefeatDialog {...props} handleClose={handleClose} />;
}
