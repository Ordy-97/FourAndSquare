import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import VolumeOffOutlinedIcon from '@mui/icons-material/VolumeOffOutlined';
import VolumeUpOutlinedIcon from '@mui/icons-material/VolumeUpOutlined';
import type { PlayerId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import type { ArenaChatMessage } from '../model/index.js';
import { getArenaAvatarDataUri } from '../services/avatarService.js';

export interface ArenaPlayerPillProps {
  readonly role: PlayerId;
  readonly pseudo: string;
  readonly avatarSeed: string;
  readonly score: number;
  readonly isActive: boolean;
  readonly isMe: boolean;
  readonly timeouts: number;
  readonly bubble: ArenaChatMessage | null;
  readonly isMuted: boolean;
  readonly onToggleMute: () => void;
}

function ChatSpeechBubble({
  role,
  bubble,
}: {
  readonly role: PlayerId;
  readonly bubble: ArenaChatMessage | null;
}): ReactNode {
  const { t } = useTranslation();
  if (!bubble) return null;
  const isP1 = role === 'player1';
  return (
    <Paper
      elevation={3}
      data-testid={`arena-chat-bubble-${role}`}
      sx={{
        position: 'absolute',
        top: -34,
        left: isP1 ? 4 : 'auto',
        right: isP1 ? 'auto' : 4,
        zIndex: 10,
        px: 1.25,
        py: 0.4,
        borderRadius: 2,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: isP1 ? 'primary.main' : 'secondary.main',
        whiteSpace: 'nowrap',
      }}
    >
      <Typography variant="caption" sx={{ fontWeight: 700 }}>
        {t(`arena.chat.${bubble.messageId}`)}
      </Typography>
    </Paper>
  );
}

function MuteButton({
  isMe,
  isMuted,
  onToggleMute,
}: {
  readonly isMe: boolean;
  readonly isMuted: boolean;
  readonly onToggleMute: () => void;
}): ReactNode {
  const { t } = useTranslation();
  if (isMe) return null;
  const label = isMuted ? t('arena.unmuteOpponent') : t('arena.muteOpponent');
  return (
    <Tooltip title={label}>
      <IconButton
        size="small"
        onClick={onToggleMute}
        aria-label={label}
        data-testid="arena-mute-btn"
      >
        {isMuted ? (
          <VolumeOffOutlinedIcon fontSize="inherit" />
        ) : (
          <VolumeUpOutlinedIcon fontSize="inherit" />
        )}
      </IconButton>
    </Tooltip>
  );
}

export function ArenaPlayerPill(props: ArenaPlayerPillProps): ReactNode {
  const { t } = useTranslation();
  const color = props.role === 'player1' ? 'primary' : 'secondary';
  const nameLabel = props.isMe ? `${props.pseudo} (${t('arena.youTag')})` : props.pseudo;

  return (
    <Box sx={{ flex: 1, minWidth: 0, position: 'relative' }}>
      <ChatSpeechBubble role={props.role} bubble={props.bubble} />
      <Paper
        variant="outlined"
        data-testid={`arena-player-pill-${props.role}`}
        data-active={props.isActive ? 'true' : 'false'}
        sx={{
          px: 1,
          py: 0.75,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 0.75,
          borderWidth: props.isActive ? 2 : 1,
          borderColor: props.isActive ? `${color}.main` : 'divider',
          bgcolor: props.isActive ? 'action.selected' : 'background.paper',
          opacity: props.isActive ? 1 : 0.78,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>
          <Avatar
            src={getArenaAvatarDataUri(props.avatarSeed)}
            alt={props.pseudo}
            sx={{ width: 28, height: 28 }}
          />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="caption" sx={{ fontWeight: 800, display: 'block' }} noWrap>
              {nameLabel}
            </Typography>
            {props.timeouts > 0 && (
              <Typography
                variant="caption"
                color="warning.main"
                sx={{ fontSize: '0.65rem', display: 'block' }}
              >
                {t('arena.timeoutsIndicator', { count: props.timeouts })}
              </Typography>
            )}
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, flexShrink: 0 }}>
          <MuteButton isMe={props.isMe} isMuted={props.isMuted} onToggleMute={props.onToggleMute} />
          <Chip
            size="small"
            color={color}
            label={props.score}
            data-testid={`arena-score-${props.role}`}
            sx={{ fontWeight: 800, minWidth: 28 }}
          />
        </Box>
      </Paper>
    </Box>
  );
}
