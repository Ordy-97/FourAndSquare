import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import { useTranslation } from 'react-i18next';
import type { ArenaRoom } from '../model/index.js';
import { WaitingActions, WaitingBadges, WaitingFaceOffStrip } from './WaitingFaceOff.js';
import styles from './ArenaStyles.module.scss';

export interface ArenaWaitingLobbyProps {
  readonly room: ArenaRoom;
  readonly busy: boolean;
  readonly onCancel: () => Promise<void>;
}

async function copyToClipboard(text: string): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* headless fallback */
    }
  }
}

function useLobbyShare(code: string) {
  const { t } = useTranslation();
  const [copiedMode, setCopiedMode] = useState<'code' | 'link' | null>(null);
  const flash = (mode: 'code' | 'link') => {
    setCopiedMode(mode);
    setTimeout(() => setCopiedMode(null), 2000);
  };
  const onCopy = () => {
    void copyToClipboard(code);
    flash('code');
  };
  const onShare = async () => {
    const shareUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/#/arena?join=${code}`
        : `/#/arena?join=${code}`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: t('common.appName'),
          text: t('arena.shareMessage', { code }),
          url: shareUrl,
        });
        return;
      } catch {
        /* fallback */
      }
    }
    await copyToClipboard(shareUrl);
    flash('link');
  };
  return { copiedMode, onCopy, onShare };
}

const LOBBY_CARD_SX = {
  p: 2.5,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 2,
} as const;

export function ArenaWaitingLobby({ room, busy, onCancel }: ArenaWaitingLobbyProps): ReactNode {
  const { t } = useTranslation();
  const { copiedMode, onCopy, onShare } = useLobbyShare(room.code);
  const cancelProps = {
    variant: 'text' as const,
    color: 'error' as const,
    fullWidth: true,
    disabled: busy,
    startIcon: <CloseIcon />,
    'data-testid': 'arena-cancel-room-btn',
    onClick: () => void onCancel(),
    sx: { minHeight: 44, fontWeight: 800 },
  };
  return (
    <Box data-testid="arena-waiting-lobby" className={styles.gameCard} sx={LOBBY_CARD_SX}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <CircularProgress size={18} />
        <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 900 }}>
          {t('arena.waitingTitle')}
        </Typography>
      </Box>
      <WaitingFaceOffStrip room={room} />
      <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
        {t('arena.waitingSubtitle')}
      </Typography>
      <Box data-testid="arena-room-code-display" sx={{ display: 'flex', gap: 1 }}>
        {room.code.split('').map((ch, idx) => (
          <Box key={idx} className={styles.codeTile}>
            {ch}
          </Box>
        ))}
      </Box>
      <WaitingActions copiedMode={copiedMode} onCopy={onCopy} onShare={() => void onShare()} />
      <WaitingBadges room={room} />
      <Button {...cancelProps}>
        {room.stakeAmount > 0 ? t('arena.cancelRoom') : t('arena.cancelRoomFree')}
      </Button>
    </Box>
  );
}
