import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import ChatBubbleIcon from '@mui/icons-material/ChatBubble';
import type { PlayerId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import type { ArenaChatMessage } from '../model/index.js';
import { PillNameRow, PillTopRow } from './ArenaPlayerPillParts.js';
import styles from './ArenaStyles.module.scss';

export interface ArenaPlayerPillProps {
  readonly role: PlayerId;
  readonly side: 'left' | 'right';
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

function DynamicChatBubble({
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

function buildPillPaperSx(isActive: boolean, color: 'primary' | 'secondary') {
  return {
    borderWidth: isActive ? 2 : 1.5,
    borderColor: isActive ? `${color}.main` : 'divider',
    bgcolor: isActive ? 'action.selected' : 'background.paper',
    boxShadow: isActive ? 'var(--fas-arena-tile-shadow)' : 'none',
    opacity: isActive ? 1 : 0.82,
  } as const;
}

export function ArenaPlayerPill(p: ArenaPlayerPillProps): ReactNode {
  const color = p.role === 'player1' ? 'primary' : 'secondary';
  const paperSx = buildPillPaperSx(p.isActive, color);
  return (
    <Box sx={{ flex: 1, minWidth: 0, position: 'relative' }}>
      <Paper
        variant="outlined"
        className={styles.playerPillCard}
        data-testid={`arena-player-pill-${p.role}`}
        data-active={p.isActive ? 'true' : 'false'}
        sx={paperSx}
      >
        <PillTopRow
          avatarSeed={p.avatarSeed}
          pseudo={p.pseudo}
          isMe={p.isMe}
          isMuted={p.isMuted}
          timeouts={p.timeouts}
          score={p.score}
          color={color}
          role={p.role}
          onToggleMute={p.onToggleMute}
        />
        <PillNameRow pseudo={p.pseudo} role={p.role} />
      </Paper>
      <DynamicChatBubble role={p.role} side={p.side} bubble={p.bubble} />
    </Box>
  );
}
