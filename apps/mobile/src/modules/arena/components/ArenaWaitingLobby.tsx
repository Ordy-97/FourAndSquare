import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import { useTranslation } from 'react-i18next';
import type { ArenaRoom } from '../model/index.js';
import { formatArenaTerrainLabel } from './arenaTerrainDisplay.js';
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

function useLobbyCodeCopy(code: string) {
  const [copied, setCopied] = useState(false);
  const onCopy = () => {
    void copyToClipboard(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return { copied, onCopy };
}

const LOBBY_CARD_SX = {
  p: 2,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 1.5,
} as const;

function LobbyRoomCodeTiles({ code }: { readonly code: string }): ReactNode {
  return (
    <Box data-testid="arena-room-code-display" sx={{ display: 'flex', gap: 1 }}>
      {code.split('').map((ch, idx) => (
        <Box key={idx} className={styles.codeTile}>
          {ch}
        </Box>
      ))}
    </Box>
  );
}

export function ArenaWaitingLobby({ room, busy, onCancel }: ArenaWaitingLobbyProps): ReactNode {
  const { t } = useTranslation();
  const { copied, onCopy } = useLobbyCodeCopy(room.code);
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
      <LobbyRoomCodeTiles code={room.code} />
      <WaitingActions
        roomCode={room.code}
        stakeTier={room.stakeTier}
        terrainId={room.terrainId}
        terrainLabel={formatArenaTerrainLabel(room, t)}
        copied={copied}
        onCopy={onCopy}
      />
      <WaitingBadges room={room} />
      <Button
        variant="text"
        color="error"
        fullWidth
        disabled={busy}
        startIcon={<CloseIcon />}
        data-testid="arena-cancel-room-btn"
        onClick={() => void onCancel()}
        sx={{ minHeight: 44, fontWeight: 800 }}
      >
        {room.stakeAmount > 0 ? t('arena.cancelRoom') : t('arena.cancelRoomFree')}
      </Button>
    </Box>
  );
}
