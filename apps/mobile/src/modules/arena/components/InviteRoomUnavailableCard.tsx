import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import EventBusyOutlinedIcon from '@mui/icons-material/EventBusyOutlined';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { useTranslation } from 'react-i18next';
import { tactileCtaSx } from './arenaButtonSx.js';
import styles from './ArenaStyles.module.scss';

export interface InviteRoomUnavailableCardProps {
  readonly errorCode: string;
  readonly onPlayAdventure: () => void;
}

const CARD_SX = {
  p: 2.5,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center',
  gap: 1.5,
} as const;

export function InviteRoomUnavailableCard({
  errorCode,
  onPlayAdventure,
}: InviteRoomUnavailableCardProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box data-testid="invite-room-unavailable" className={styles.gameCard} sx={CARD_SX}>
      <EventBusyOutlinedIcon color="warning" sx={{ fontSize: 40 }} />
      <Typography variant="h6" component="h2" sx={{ fontWeight: 900 }}>
        {t('arena.inviteUnavailableTitle')}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {t('arena.inviteUnavailableSubtitle')}
      </Typography>
      <Alert severity="info" sx={{ width: '100%' }}>
        {t(`arena.errors.${errorCode}`, { defaultValue: t('arena.errors.ROOM_NOT_AVAILABLE') })}
      </Alert>
      <Button
        variant="contained"
        fullWidth
        startIcon={<PlayArrowIcon />}
        data-testid="invite-play-adventure-btn"
        onClick={onPlayAdventure}
        sx={tactileCtaSx('primary')}
      >
        {t('arena.playAdventureButton')}
      </Button>
    </Box>
  );
}
