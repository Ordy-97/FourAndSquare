import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { GameModal } from '@fourandsquare/ui';
import { ArenaUnlockHeader } from './ArenaUnlockHeader.js';
import { ArenaUnlockActions } from './ArenaUnlockActions.js';
import { analyticsService } from '../../../../services/analyticsService.js';

export interface ArenaUnlockModalProps {
  readonly open: boolean;
  readonly onDiscover?: () => void;
  readonly onLater?: () => void;
  readonly onConfirm?: () => void;
  readonly onClose?: () => void;
  readonly 'data-testid'?: string;
  readonly discoverTestId?: string;
  readonly laterTestId?: string;
}

const CONTENT_BOX_SX = {
  p: '20px 20px 24px 20px',
  textAlign: 'center' as const,
};

function ArenaUnlockTitle(): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      <Chip
        size="small"
        color="secondary"
        label={t('adventure.play.arenaMilestoneChip', 'Étape franchie !')}
        data-testid="arena-unlock-milestone-chip"
        sx={{ fontWeight: 800, mb: 0.75 }}
      />
      <Typography
        variant="h6"
        component="h2"
        id="arena-unlock-title"
        data-testid="arena-unlock-title"
        sx={{ fontWeight: 'bold', mt: 0.75 }}
      >
        {t('adventure.arenaUnlock.title', 'Arène débloquée !')}
      </Typography>
      <Typography
        variant="body2"
        id="arena-unlock-subtitle"
        data-testid="arena-unlock-subtitle"
        noWrap
        sx={{ color: 'text.secondary', maxWidth: '100%', overflow: 'hidden' }}
      >
        {t('adventure.arenaUnlock.subtitle', "Le mode compétitif t'attend.")}
      </Typography>
    </>
  );
}

function ArenaUnlockBody({
  onDiscover,
  onLater,
  discoverTestId,
  laterTestId,
}: {
  readonly onDiscover: () => void;
  readonly onLater: () => void;
  readonly discoverTestId?: string;
  readonly laterTestId?: string;
}): ReactNode {
  return (
    <Box sx={CONTENT_BOX_SX}>
      <ArenaUnlockTitle />
      <ArenaUnlockActions
        onDiscover={onDiscover}
        onLater={onLater}
        discoverTestId={discoverTestId}
        laterTestId={laterTestId}
      />
    </Box>
  );
}

export function ArenaUnlockModal(props: ArenaUnlockModalProps): ReactNode {
  const handleDiscover = () => {
    analyticsService.track({ eventName: 'arena_unlocked' });
    if (props.onDiscover) props.onDiscover();
    else if (props.onConfirm) props.onConfirm();
    else props.onClose?.();
  };

  const handleLater = () => {
    if (props.onLater) props.onLater();
    else props.onClose?.();
  };

  const handleClose = (_?: object, reason?: 'backdropClick' | 'escapeKeyDown') => {
    if (reason === 'backdropClick') return;
    props.onClose?.();
  };

  return (
    <GameModal
      open={props.open}
      onClose={handleClose}
      variant="unlock"
      paperSx={{ p: 0 }}
      aria-labelledby="arena-unlock-title"
      aria-describedby="arena-unlock-subtitle"
      data-testid={props['data-testid'] ?? 'arena-unlock-dialog'}
    >
      <ArenaUnlockHeader />
      <ArenaUnlockBody
        onDiscover={handleDiscover}
        onLater={handleLater}
        discoverTestId={props.discoverTestId}
        laterTestId={props.laterTestId}
      />
    </GameModal>
  );
}
