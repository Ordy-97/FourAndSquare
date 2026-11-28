import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import ChatBubbleIcon from '@mui/icons-material/ChatBubble';
import VolumeOffOutlinedIcon from '@mui/icons-material/VolumeOffOutlined';
import VolumeUpOutlinedIcon from '@mui/icons-material/VolumeUpOutlined';
import type { PlayerId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import type { ArenaChatMessage } from '../model/index.js';
import { getArenaAvatarDataUri } from '../services/avatarService.js';
import styles from './ArenaStyles.module.scss';

export function DynamicChatBubble({
  role,
  side,
  bubble,
}: {
  readonly role: PlayerId;
  readonly side: 'left' | 'right';
  readonly bubble: ArenaChatMessage | null;
}): ReactNode {
  const { t } = useTranslation();
  if (!bubble) return null;
  const cls = [
    styles.chatBubbleDynamic,
    side === 'left' ? styles.chatBubbleLeft : styles.chatBubbleRight,
    role === 'player1' ? styles.chatBubbleP1 : styles.chatBubbleP2,
  ].join(' ');
  return (
    <Box key={bubble.id} className={cls} data-testid={`arena-chat-bubble-${role}`} data-side={side}>
      <ChatBubbleIcon sx={{ fontSize: 12, opacity: 0.9, flexShrink: 0 }} />
      <Typography variant="caption" sx={{ fontWeight: 800, lineHeight: 1.2 }} noWrap>
        {t(`arena.chat.${bubble.messageId}`)}
      </Typography>
    </Box>
  );
}

export function PillIdentity({
  pseudo,
  avatarSeed,
  isMe,
  timeouts,
}: {
  readonly pseudo: string;
  readonly avatarSeed: string;
  readonly isMe: boolean;
  readonly timeouts: number;
}): ReactNode {
  const { t } = useTranslation();
  const label = isMe ? `${pseudo} (${t('arena.youTag')})` : pseudo;
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>
      <Avatar src={getArenaAvatarDataUri(avatarSeed)} alt={pseudo} sx={{ width: 28, height: 28 }} />
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" sx={{ fontWeight: 900, display: 'block' }} noWrap>
          {label}
        </Typography>
        {timeouts > 0 && (
          <Typography
            variant="caption"
            color="warning.main"
            sx={{ fontSize: '0.65rem', display: 'block' }}
          >
            {t('arena.timeoutsIndicator', { count: timeouts })}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

export function PillActions(p: {
  readonly isMe: boolean;
  readonly isMuted: boolean;
  readonly score: number;
  readonly color: 'primary' | 'secondary';
  readonly role: PlayerId;
  readonly onToggleMute: () => void;
}): ReactNode {
  const { t } = useTranslation();
  const label = p.isMuted ? t('arena.unmuteOpponent') : t('arena.muteOpponent');
  const icon = p.isMuted ? (
    <VolumeOffOutlinedIcon fontSize="inherit" />
  ) : (
    <VolumeUpOutlinedIcon fontSize="inherit" />
  );
  const btn = !p.isMe && (
    <Tooltip title={label}>
      <IconButton
        size="small"
        onClick={p.onToggleMute}
        aria-label={label}
        data-testid="arena-mute-btn"
      >
        {icon}
      </IconButton>
    </Tooltip>
  );
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, flexShrink: 0 }}>
      {btn}
      <Chip
        size="small"
        color={p.color}
        label={p.score}
        data-testid={`arena-score-${p.role}`}
        sx={{ fontWeight: 900, minWidth: 28 }}
      />
    </Box>
  );
}
