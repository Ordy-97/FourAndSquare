import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import VolumeOffOutlinedIcon from '@mui/icons-material/VolumeOffOutlined';
import VolumeUpOutlinedIcon from '@mui/icons-material/VolumeUpOutlined';
import type { PlayerId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { getArenaAvatarDataUri } from '../services/avatarService.js';
import styles from './ArenaStyles.module.scss';

function TimeoutDots({ timeouts, role }: { readonly timeouts: number; readonly role: PlayerId }) {
  if (timeouts <= 0) return null;
  return (
    <Box
      sx={{ display: 'inline-flex', gap: '2px', ml: 0.25 }}
      data-testid={`arena-timeouts-${role}`}
    >
      {[1, 2, 3].map((step) => (
        <Box
          key={step}
          className={`${styles.playerPillTimeoutDot ?? ''} ${timeouts >= step ? (styles.playerPillTimeoutDotActive ?? '') : ''}`.trim()}
        />
      ))}
    </Box>
  );
}

function SelfYouBadge({ role }: { readonly role: PlayerId }): ReactNode {
  const { t } = useTranslation();
  const tint =
    role === 'player1' ? 'var(--fas-arena-pill-p1-tint)' : 'var(--fas-arena-pill-p2-tint)';
  return (
    <Box
      component="span"
      sx={{
        px: 0.5,
        py: 0.1,
        borderRadius: 1,
        bgcolor: tint,
        color: `${role === 'player1' ? 'primary' : 'secondary'}.main`,
        fontSize: '0.58rem',
        fontWeight: 900,
        lineHeight: 1.2,
      }}
    >
      {t('arena.youTag')}
    </Box>
  );
}

function MuteChipBtn({
  isMuted,
  onToggle,
}: {
  readonly isMuted: boolean;
  readonly onToggle: () => void;
}) {
  const { t } = useTranslation();
  const label = isMuted ? t('arena.unmuteOpponent') : t('arena.muteOpponent');
  return (
    <Tooltip title={label}>
      <IconButton
        size="small"
        onClick={onToggle}
        aria-label={label}
        data-testid="arena-mute-btn"
        sx={{ p: 0.25, width: 22, height: 22 }}
      >
        {isMuted ? (
          <VolumeOffOutlinedIcon sx={{ fontSize: 14 }} />
        ) : (
          <VolumeUpOutlinedIcon sx={{ fontSize: 14 }} />
        )}
      </IconButton>
    </Tooltip>
  );
}

export interface PillTopRowProps {
  readonly avatarSeed: string;
  readonly pseudo: string;
  readonly isMe: boolean;
  readonly isMuted: boolean;
  readonly timeouts: number;
  readonly score: number;
  readonly color: 'primary' | 'secondary';
  readonly role: PlayerId;
  readonly onToggleMute: () => void;
}

const TOP_ROW_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 0.5,
  height: 22,
} as const;

function PillLeftCluster(p: PillTopRowProps): ReactNode {
  const control = p.isMe ? (
    <SelfYouBadge role={p.role} />
  ) : (
    <MuteChipBtn isMuted={p.isMuted} onToggle={p.onToggleMute} />
  );
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, minWidth: 0 }}>
      <Avatar
        src={getArenaAvatarDataUri(p.avatarSeed)}
        alt={p.pseudo}
        sx={{ width: 22, height: 22 }}
      />
      {control}
      <TimeoutDots timeouts={p.timeouts} role={p.role} />
    </Box>
  );
}

export function PillTopRow(p: PillTopRowProps): ReactNode {
  return (
    <Box sx={TOP_ROW_SX}>
      <PillLeftCluster {...p} />
      <Chip
        size="small"
        color={p.color}
        label={p.score}
        data-testid={`arena-score-${p.role}`}
        sx={{ fontWeight: 900, height: 21, minWidth: 26, '& .MuiChip-label': { px: 0.75 } }}
      />
    </Box>
  );
}

export function PillNameRow({
  pseudo,
  role,
}: {
  readonly pseudo: string;
  readonly role: PlayerId;
}): ReactNode {
  return (
    <Typography
      variant="caption"
      data-testid={`arena-player-name-${role}`}
      className={styles.playerPillName}
      sx={{ fontSize: pseudo.length > 13 ? '0.66rem' : '0.75rem', display: 'block' }}
    >
      {pseudo}
    </Typography>
  );
}
