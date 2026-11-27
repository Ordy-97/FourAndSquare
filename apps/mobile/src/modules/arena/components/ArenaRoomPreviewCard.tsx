import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import LoginIcon from '@mui/icons-material/Login';
import { canAffordArenaTier } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import type { ArenaRoomPreview } from '../model/index.js';
import { getArenaAvatarDataUri } from '../services/avatarService.js';

export interface ArenaRoomPreviewCardProps {
  readonly preview: ArenaRoomPreview;
  readonly coins: number;
  readonly xp: number;
  readonly busy: boolean;
  readonly isOnline: boolean;
  readonly onJoin: (code: string) => Promise<void>;
}

function PreviewWarning({
  isWaiting,
  allowed,
  reason,
  stakeAmount,
}: {
  readonly isWaiting: boolean;
  readonly allowed: boolean;
  readonly reason?: string;
  readonly stakeAmount: number;
}): ReactNode {
  const { t } = useTranslation();
  if (!isWaiting) return <Alert severity="warning">{t('arena.errors.ROOM_NOT_AVAILABLE')}</Alert>;
  if (!allowed) {
    return (
      <Alert severity="warning">
        {reason === 'insufficient_xp'
          ? t('arena.errors.INSUFFICIENT_XP')
          : t('arena.insufficientCoins', { stake: stakeAmount })}
      </Alert>
    );
  }
  return null;
}

export function ArenaRoomPreviewCard(props: ArenaRoomPreviewCardProps): ReactNode {
  const { preview, coins, xp, busy, isOnline, onJoin } = props;
  const { t } = useTranslation();
  const afford = canAffordArenaTier(preview.stakeTier, coins, xp);
  const isWaiting = preview.status === 'waiting';
  const targetText =
    preview.targetScore === 0
      ? t('arena.targetOpenGrid')
      : t('arena.targetPoints', { count: preview.targetScore });
  const joinLabel =
    preview.stakeAmount > 0
      ? t('arena.joinConfirmButton', { stake: preview.stakeAmount })
      : t('arena.joinConfirmFreeButton');

  return (
    <Paper
      variant="outlined"
      data-testid="arena-room-preview"
      sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5, borderRadius: 2 }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Avatar src={getArenaAvatarDataUri(preview.hostAvatar)} alt={preview.hostPseudo} />
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              {t('arena.previewHost', { pseudo: preview.hostPseudo })}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {t('arena.previewSettings', {
                grid: preview.gridSize,
                seconds: preview.turnSeconds,
                target: targetText,
              })}
            </Typography>
          </Box>
        </Box>
        {preview.stakeAmount > 0 && (
          <Chip
            size="small"
            color="warning"
            label={t('arena.potValue', { pot: preview.stakeAmount * 2 })}
          />
        )}
      </Box>
      <PreviewWarning
        isWaiting={isWaiting}
        allowed={afford.allowed}
        reason={afford.reason}
        stakeAmount={preview.stakeAmount}
      />
      <Button
        variant="contained"
        size="large"
        fullWidth
        startIcon={<LoginIcon />}
        disabled={busy || !isOnline || !isWaiting || !afford.allowed}
        data-testid="arena-join-confirm-btn"
        onClick={() => void onJoin(preview.code)}
        sx={{ minHeight: 48 }}
      >
        {joinLabel}
      </Button>
    </Paper>
  );
}
