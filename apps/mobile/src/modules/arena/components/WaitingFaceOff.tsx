import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import CheckIcon from '@mui/icons-material/Check';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { useTranslation } from 'react-i18next';
import { InviteFriendButton } from '../../../features/invite/index.js';
import { hasSquareSizeRestriction } from '../../../shared/ui/index.js';
import type { ArenaStakeTierId } from '@fourandsquare/game-core';
import type { ArenaRoom } from '../model/index.js';
import { getArenaAvatarDataUri } from '../services/avatarService.js';
import { formatArenaTerrainLabel } from './arenaTerrainDisplay.js';
import { tactileCtaSx } from './arenaButtonSx.js';
import styles from './ArenaStyles.module.scss';

const HOST_AVATAR_SX = {
  width: 52,
  height: 52,
  border: '2px solid',
  borderColor: 'primary.main',
} as const;
const CHALLENGER_SX = {
  width: 52,
  height: 52,
  bgcolor: 'action.hover',
  border: '2px dashed',
  borderColor: 'secondary.main',
  color: 'secondary.main',
  fontWeight: 900,
} as const;
const SLOT_SX = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 0.5,
  minWidth: 82,
} as const;

function ChallengerSlot(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={SLOT_SX}>
      <Avatar className={styles.challengerPulse} sx={CHALLENGER_SX}>
        ?
      </Avatar>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }} noWrap>
        {t('arena.waitingChallenger')}
      </Typography>
    </Box>
  );
}

export function WaitingFaceOffStrip({ room }: { readonly room: ArenaRoom }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        width: '100%',
      }}
    >
      <Box sx={SLOT_SX}>
        <Avatar
          src={getArenaAvatarDataUri(room.hostAvatar)}
          alt={room.hostPseudo}
          sx={HOST_AVATAR_SX}
        />
        <Typography variant="caption" sx={{ fontWeight: 800 }} noWrap>
          {room.hostPseudo}
        </Typography>
      </Box>
      <Box className={styles.vsBadge}>{t('arena.vsLabel')}</Box>
      <ChallengerSlot />
    </Box>
  );
}

interface WaitingActionsProps {
  readonly roomCode: string;
  readonly stakeTier?: ArenaStakeTierId;
  readonly terrainId?: string;
  readonly terrainLabel?: string;
  readonly copied: boolean;
  readonly onCopy: () => void;
}

export function WaitingActions(p: WaitingActionsProps): ReactNode {
  const { t } = useTranslation();
  const isFriendly = (p.stakeTier ?? 'classic') === 'friendly';
  const copySx = isFriendly
    ? { minHeight: 46, borderRadius: '14px', fontWeight: 800 }
    : tactileCtaSx('primary', 46);
  return (
    <Box sx={{ display: 'flex', gap: 1, width: '100%' }}>
      <Button
        variant={isFriendly ? 'outlined' : 'contained'}
        fullWidth
        startIcon={p.copied ? <CheckIcon /> : <ContentCopyIcon />}
        data-testid="arena-copy-code-btn"
        onClick={p.onCopy}
        sx={copySx}
      >
        {p.copied ? t('arena.codeCopied') : t('arena.copyCode')}
      </Button>
      <InviteFriendButton
        context={isFriendly ? 'friendly_lobby' : 'arena_lobby'}
        roomCode={p.roomCode}
        terrainId={p.terrainId}
        terrainLabel={p.terrainLabel}
        variant={isFriendly ? 'contained' : 'outlined'}
        fullWidth
        testId="arena-invite-friend-btn"
        sx={{ minHeight: 46, borderRadius: '14px', fontWeight: 800, px: 1.25 }}
      />
    </Box>
  );
}

export function WaitingBadges({ room }: { readonly room: ArenaRoom }): ReactNode {
  const { t } = useTranslation();
  const target =
    room.targetScore === 0
      ? t('arena.targetOpenGrid')
      : t('arena.targetPoints', { count: room.targetScore });
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, justifyContent: 'center' }}>
      <Chip
        size="small"
        data-testid="arena-terrain-chip"
        color={hasSquareSizeRestriction(room.squareSizes) ? 'primary' : 'default'}
        label={formatArenaTerrainLabel(room, t)}
        variant="outlined"
      />
      <Chip size="small" label={`${room.turnSeconds} s`} variant="outlined" />
      <Chip size="small" label={target} variant="outlined" />
      {room.stakeAmount > 0 && (
        <Chip
          size="small"
          icon={<EmojiEventsIcon />}
          color="warning"
          label={t('arena.potValue', { pot: room.stakeAmount * 2 })}
          sx={{ fontWeight: 800 }}
        />
      )}
    </Box>
  );
}
