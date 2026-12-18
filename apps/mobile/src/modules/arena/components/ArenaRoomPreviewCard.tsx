import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import LoginIcon from '@mui/icons-material/Login';
import { canAffordArenaTier } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import type { ArenaRoomPreview } from '../model/index.js';
import { getArenaAvatarDataUri } from '../services/avatarService.js';
import { formatArenaTerrainLabel, isArenaRoomClientSupported } from './arenaTerrainDisplay.js';
import { TerrainUpdateBanner } from './TerrainUpdateBanner.js';
import { tactileCtaSx } from './arenaButtonSx.js';
import styles from './ArenaStyles.module.scss';

export interface ArenaRoomPreviewCardProps {
  readonly preview: ArenaRoomPreview;
  readonly coins: number;
  readonly xp: number;
  readonly isArenaUnlocked?: boolean;
  readonly busy: boolean;
  readonly isOnline: boolean;
  readonly onJoin: (code: string) => Promise<void>;
}

function PreviewWarning(p: {
  readonly isWaiting: boolean;
  readonly allowed: boolean;
  readonly reason?: string;
  readonly stakeAmount: number;
}): ReactNode {
  const { t } = useTranslation();
  if (!p.isWaiting) return <Alert severity="warning">{t('arena.errors.ROOM_NOT_AVAILABLE')}</Alert>;
  if (!p.allowed) {
    const key =
      p.reason === 'arena_locked'
        ? t('arena.errors.ARENA_LOCKED')
        : p.reason === 'insufficient_xp'
          ? t('arena.errors.INSUFFICIENT_XP')
          : t('arena.insufficientCoins', { stake: p.stakeAmount });
    return <Alert severity="warning">{key}</Alert>;
  }
  return null;
}

function PreviewHostHeader({ preview }: { readonly preview: ArenaRoomPreview }): ReactNode {
  const { t } = useTranslation();
  const target =
    preview.targetScore === 0
      ? t('arena.targetOpenGrid')
      : t('arena.targetPoints', { count: preview.targetScore });
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
      <Avatar
        src={getArenaAvatarDataUri(preview.hostAvatar)}
        alt={preview.hostPseudo}
        sx={{ width: 44, height: 44, border: '2px solid', borderColor: 'primary.main' }}
      />
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 900 }} noWrap>
          {t('arena.previewHost', { pseudo: preview.hostPseudo })}
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
          <Chip
            size="small"
            data-testid="arena-terrain-chip"
            label={formatArenaTerrainLabel(preview, t)}
            variant="outlined"
          />
          <Chip size="small" label={`${preview.turnSeconds} s`} variant="outlined" />
          <Chip size="small" label={target} variant="outlined" />
        </Box>
      </Box>
    </Box>
  );
}

function PreviewPotBar({ stakeAmount }: { readonly stakeAmount: number }): ReactNode {
  const { t } = useTranslation();
  if (stakeAmount <= 0) return null;
  return (
    <Box className={styles.potBanner} sx={{ py: 0.75 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
        <EmojiEventsIcon fontSize="small" />
        <Typography variant="subtitle2" sx={{ fontWeight: 900 }}>
          {t('arena.potValue', { pot: stakeAmount * 2 })}
        </Typography>
      </Box>
    </Box>
  );
}

export function ArenaRoomPreviewCard(props: ArenaRoomPreviewCardProps): ReactNode {
  const { preview, coins, xp, isArenaUnlocked = true, busy, isOnline, onJoin } = props;
  const { t } = useTranslation();
  const afford = canAffordArenaTier(preview.stakeTier, coins, xp, isArenaUnlocked);
  const supported = isArenaRoomClientSupported(preview.minAppVersion);
  const isWaiting = preview.status === 'waiting';
  const label =
    preview.stakeAmount > 0
      ? t('arena.joinConfirmButton', { stake: preview.stakeAmount })
      : t('arena.joinConfirmFreeButton');
  return (
    <Box
      data-testid="arena-room-preview"
      className={styles.gameCard}
      sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5, borderColor: 'primary.main' }}
    >
      <PreviewHostHeader preview={preview} />
      <PreviewPotBar stakeAmount={preview.stakeAmount} />
      <TerrainUpdateBanner minAppVersion={preview.minAppVersion} />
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
        disabled={busy || !isOnline || !isWaiting || !afford.allowed || !supported}
        data-testid="arena-join-confirm-btn"
        onClick={() => void onJoin(preview.code)}
        sx={tactileCtaSx(preview.stakeAmount > 0 ? 'gold' : 'primary')}
      >
        {label}
      </Button>
    </Box>
  );
}
