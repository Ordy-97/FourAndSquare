import { useState, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import type { SxProps, Theme } from '@mui/material/styles';
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined';
import { useTranslation } from 'react-i18next';
import { analyticsService } from '../../services/analyticsService.js';
import {
  buildInviteUrl,
  triggerFriendInvite,
  type InviteContext,
  type InviteShareEnv,
} from '../../shared/invite/index.js';

export interface InviteFriendButtonProps {
  readonly context: InviteContext;
  readonly roomCode?: string;
  readonly terrainId?: string;
  readonly terrainLabel?: string;
  readonly variant?: 'outlined' | 'contained' | 'text';
  readonly size?: 'small' | 'medium';
  readonly fullWidth?: boolean;
  readonly testId?: string;
  readonly sx?: SxProps<Theme>;
  readonly shareEnv?: InviteShareEnv;
}

function CopiedSnackbar({
  open,
  onClose,
}: {
  readonly open: boolean;
  readonly onClose: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Snackbar
      open={open}
      autoHideDuration={2500}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      data-testid="invite-copied-snackbar"
    >
      <Alert severity="success" variant="filled" onClose={onClose} sx={{ width: '100%' }}>
        {t('invite.copiedSnackbar')}
      </Alert>
    </Snackbar>
  );
}

function formatInviteMessage(
  t: (k: string, o?: Record<string, unknown>) => string,
  opts: {
    readonly context: InviteContext;
    readonly roomCode?: string;
    readonly terrainLabel?: string;
  },
): string {
  if (!opts.roomCode) return t('invite.messageSettings');
  if (opts.terrainLabel) {
    const key =
      opts.context === 'friendly_lobby'
        ? 'invite.messageFriendlyLobbyTerrain'
        : 'invite.messageArenaLobbyTerrain';
    return t(key, { code: opts.roomCode, terrain: opts.terrainLabel });
  }
  return t(
    opts.context === 'friendly_lobby' ? 'invite.messageFriendlyLobby' : 'invite.messageArenaLobby',
    {
      code: opts.roomCode,
    },
  );
}

function useInviteHandler(
  p: Pick<
    InviteFriendButtonProps,
    'context' | 'roomCode' | 'terrainId' | 'terrainLabel' | 'shareEnv'
  >,
) {
  const { t } = useTranslation();
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  const handleInvite = async () => {
    const devBaseUrl =
      import.meta.env.DEV &&
      !import.meta.env.VITEST &&
      typeof window !== 'undefined' &&
      p.context === 'friendly_lobby'
        ? `${window.location.origin}/`
        : undefined;
    const url = buildInviteUrl(p.roomCode, p.context, devBaseUrl, p.terrainId);
    const text = formatInviteMessage(t, p);
    const result = await triggerFriendInvite(
      { title: t('invite.shareTitle'), text, url },
      p.shareEnv,
    );
    if (!result.shared) return;
    analyticsService.track({
      eventName: 'friend_invite_sent',
      properties: { channel: result.channel, context: p.context },
    });
    if (result.channel === 'copy') setSnackbarOpen(true);
  };

  return { snackbarOpen, closeSnackbar: () => setSnackbarOpen(false), handleInvite };
}

export function InviteFriendButton({
  context,
  roomCode,
  terrainId,
  terrainLabel,
  variant = 'outlined',
  size = 'small',
  fullWidth = false,
  testId = 'invite-friend-btn',
  sx,
  shareEnv,
}: InviteFriendButtonProps): ReactNode {
  const { t } = useTranslation();
  const { snackbarOpen, closeSnackbar, handleInvite } = useInviteHandler({
    context,
    roomCode,
    terrainId,
    terrainLabel,
    shareEnv,
  });

  return (
    <>
      <Button
        variant={variant}
        color="primary"
        size={size}
        fullWidth={fullWidth}
        startIcon={<PersonAddOutlinedIcon />}
        onClick={() => void handleInvite()}
        data-testid={testId}
        sx={sx}
      >
        {t('invite.buttonLabel')}
      </Button>
      <CopiedSnackbar open={snackbarOpen} onClose={closeSnackbar} />
    </>
  );
}
