import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ShareIcon from '@mui/icons-material/Share';
import { useTranslation } from 'react-i18next';
import type { ArenaRoom } from '../model/index.js';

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
      // Clipboard blocked in some headless contexts
    }
  }
}

function WaitingActions({
  copiedMode,
  onCopy,
  onShare,
}: {
  readonly copiedMode: 'code' | 'link' | null;
  readonly onCopy: () => void;
  readonly onShare: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', gap: 1, width: '100%' }}>
      <Button
        variant="contained"
        fullWidth
        startIcon={copiedMode === 'code' ? <CheckIcon /> : <ContentCopyIcon />}
        data-testid="arena-copy-code-btn"
        onClick={onCopy}
        sx={{ minHeight: 44 }}
      >
        {copiedMode === 'code' ? t('arena.codeCopied') : t('arena.copyCode')}
      </Button>
      <Button
        variant="outlined"
        fullWidth
        startIcon={copiedMode === 'link' ? <CheckIcon /> : <ShareIcon />}
        data-testid="arena-share-link-btn"
        onClick={onShare}
        sx={{ minHeight: 44 }}
      >
        {copiedMode === 'link' ? t('arena.linkCopied') : t('arena.shareLink')}
      </Button>
    </Box>
  );
}

function WaitingBadges({ room }: { readonly room: ArenaRoom }): ReactNode {
  const { t } = useTranslation();
  const targetText =
    room.targetScore === 0
      ? t('arena.targetOpenGrid')
      : t('arena.targetPoints', { count: room.targetScore });
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, justifyContent: 'center' }}>
      <Chip size="small" label={`${room.gridSize}×${room.gridSize}`} variant="outlined" />
      <Chip size="small" label={`${room.turnSeconds} s`} variant="outlined" />
      <Chip size="small" label={targetText} variant="outlined" />
      {room.stakeAmount > 0 && (
        <Chip
          size="small"
          color="warning"
          variant="outlined"
          label={t('arena.potValue', { pot: room.stakeAmount * 2 })}
        />
      )}
    </Box>
  );
}

export function ArenaWaitingLobby({ room, busy, onCancel }: ArenaWaitingLobbyProps): ReactNode {
  const { t } = useTranslation();
  const [copiedMode, setCopiedMode] = useState<'code' | 'link' | null>(null);
  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/#/arena?join=${room.code}`
      : `/#/arena?join=${room.code}`;

  const flashCopy = (mode: 'code' | 'link') => {
    setCopiedMode(mode);
    setTimeout(() => setCopiedMode(null), 2000);
  };

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: t('common.appName'),
          text: t('arena.shareMessage', { code: room.code }),
          url: shareUrl,
        });
        return;
      } catch {
        /* fallback */
      }
    }
    await copyToClipboard(shareUrl);
    flashCopy('link');
  };

  return (
    <Paper
      variant="outlined"
      data-testid="arena-waiting-lobby"
      sx={{
        p: 2.5,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
        borderRadius: 2,
      }}
    >
      <CircularProgress size={28} />
      <Typography variant="h6" component="h2" sx={{ fontWeight: 800 }}>
        {t('arena.waitingTitle')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
        {t('arena.waitingSubtitle')}
      </Typography>
      <Paper
        elevation={0}
        sx={{
          px: 3,
          py: 1.5,
          bgcolor: 'action.hover',
          borderRadius: 2,
          border: '1px dashed',
          borderColor: 'primary.main',
        }}
      >
        <Typography
          variant="h4"
          data-testid="arena-room-code-display"
          sx={{ fontWeight: 800, letterSpacing: '0.3em', pl: '0.3em' }}
        >
          {room.code}
        </Typography>
      </Paper>
      <WaitingActions
        copiedMode={copiedMode}
        onCopy={() => {
          void copyToClipboard(room.code);
          flashCopy('code');
        }}
        onShare={() => void handleShare()}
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
        sx={{ minHeight: 44 }}
      >
        {room.stakeAmount > 0 ? t('arena.cancelRoom') : t('arena.cancelRoomFree')}
      </Button>
    </Paper>
  );
}
