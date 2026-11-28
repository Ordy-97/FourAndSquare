import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import type { PlayerId } from '@fourandsquare/game-core';
import type { ArenaChatMessage } from '../model/index.js';
import { DynamicChatBubble, PillActions, PillIdentity } from './ArenaPlayerPillParts.js';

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

function buildPillPaperSx(isActive: boolean, color: 'primary' | 'secondary') {
  return {
    px: 1,
    py: 0.75,
    borderRadius: 2,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 0.75,
    borderWidth: isActive ? 2 : 1.5,
    borderColor: isActive ? `${color}.main` : 'divider',
    bgcolor: isActive ? 'action.selected' : 'background.paper',
    boxShadow: isActive ? 'var(--fas-arena-tile-shadow)' : 'none',
    opacity: isActive ? 1 : 0.78,
  } as const;
}

export function ArenaPlayerPill(p: ArenaPlayerPillProps): ReactNode {
  const color = p.role === 'player1' ? 'primary' : 'secondary';
  const paperSx = buildPillPaperSx(p.isActive, color);
  return (
    <Box sx={{ flex: 1, minWidth: 0, position: 'relative' }}>
      <Paper
        variant="outlined"
        data-testid={`arena-player-pill-${p.role}`}
        data-active={p.isActive ? 'true' : 'false'}
        sx={paperSx}
      >
        <PillIdentity
          pseudo={p.pseudo}
          avatarSeed={p.avatarSeed}
          isMe={p.isMe}
          timeouts={p.timeouts}
        />
        <PillActions
          isMe={p.isMe}
          isMuted={p.isMuted}
          score={p.score}
          color={color}
          role={p.role}
          onToggleMute={p.onToggleMute}
        />
      </Paper>
      <DynamicChatBubble role={p.role} side={p.side} bubble={p.bubble} />
    </Box>
  );
}
