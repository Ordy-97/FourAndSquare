import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Typography from '@mui/material/Typography';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import { useTranslation } from 'react-i18next';
import type { GameState } from '@fourandsquare/game-core';
import type { SalonConfig } from '../model/index.js';
import { resolveSalonEndSummary, type SalonEndSummary } from '../services/index.js';

export interface SalonGameOverDialogProps {
  readonly open: boolean;
  readonly state: GameState;
  readonly config: SalonConfig;
  readonly onReplay: () => void;
  readonly onChangeRules: () => void;
}

function ScoreBadgeRow({ summary }: { readonly summary: SalonEndSummary }): ReactNode {
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 2,
        px: 2,
        py: 0.75,
        bgcolor: 'action.hover',
        borderRadius: 2,
      }}
    >
      <Typography variant="body1" sx={{ fontWeight: 800 }}>
        {summary.player1Name} : {summary.scoreP1}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        —
      </Typography>
      <Typography variant="body1" sx={{ fontWeight: 800 }}>
        {summary.opponentName} : {summary.scoreP2}
      </Typography>
    </Box>
  );
}

function DialogButtons({
  onReplay,
  onChangeRules,
}: {
  readonly onReplay: () => void;
  readonly onChangeRules: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <DialogActions sx={{ flexDirection: 'column', gap: 1, px: 2, pb: 1 }}>
      <Button
        fullWidth
        variant="contained"
        color="primary"
        size="large"
        startIcon={<PlayArrowIcon />}
        onClick={onReplay}
        data-testid="salon-game-over-replay"
        sx={{ fontWeight: 800, minHeight: 44 }}
      >
        {t('lounge.playAgain')}
      </Button>
      <Button
        fullWidth
        variant="outlined"
        color="inherit"
        size="medium"
        startIcon={<TuneOutlinedIcon />}
        onClick={onChangeRules}
        data-testid="salon-game-over-rules"
        sx={{ fontWeight: 700, minHeight: 40 }}
      >
        {t('lounge.changeRules')}
      </Button>
    </DialogActions>
  );
}

const dialogPaperSx = {
  borderRadius: 3,
  p: 1.5,
  textAlign: 'center',
  maxWidth: 340,
  mx: 'auto',
} as const;

export function SalonGameOverDialog({
  open,
  state,
  config,
  onReplay,
  onChangeRules,
}: SalonGameOverDialogProps): ReactNode {
  const { t } = useTranslation();
  const summary = resolveSalonEndSummary(state, config, t);

  return (
    <Dialog open={open} fullWidth maxWidth="xs" PaperProps={{ sx: dialogPaperSx }}>
      <DialogTitle sx={{ fontWeight: 800, pb: 0.5 }}>{t('lounge.gameOverTitle')}</DialogTitle>
      <DialogContent sx={{ py: 1.5 }}>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 900,
            color: summary.isVictory ? 'primary.main' : 'text.primary',
            mb: 1,
          }}
          data-testid="salon-game-over-winner"
        >
          {summary.title}
        </Typography>
        <ScoreBadgeRow summary={summary} />
      </DialogContent>
      <DialogButtons onReplay={onReplay} onChangeRules={onChangeRules} />
    </Dialog>
  );
}
