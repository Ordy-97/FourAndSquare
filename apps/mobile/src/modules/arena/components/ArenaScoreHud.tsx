import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import type { PlayerId } from '@fourandsquare/game-core';
import type { ArenaChatMessage, ArenaRoom } from '../model/index.js';
import { ArenaPlayerPill } from './ArenaPlayerPill.js';

export interface ArenaScoreHudProps {
  readonly room: ArenaRoom;
  readonly myRole: PlayerId | null;
  readonly turnRemainingMs: number;
  readonly bubbles: Readonly<Record<PlayerId, ArenaChatMessage | null>>;
  readonly isMuted: boolean;
  readonly onToggleMute: () => void;
}

function ArenaTurnBar({
  room,
  turnRemainingMs,
}: {
  readonly room: ArenaRoom;
  readonly turnRemainingMs: number;
}): ReactNode {
  if (room.status !== 'playing') return null;
  const totalMs = room.turnSeconds * 1000;
  const percent = totalMs > 0 ? Math.max(0, Math.min(100, (turnRemainingMs / totalMs) * 100)) : 0;
  const seconds = Math.ceil(turnRemainingMs / 1000);
  const isAlert = turnRemainingMs <= 3000;
  const barColor = isAlert ? 'error' : room.activePlayer === 'player1' ? 'primary' : 'secondary';

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }} data-testid="arena-turn-timer">
      <LinearProgress
        variant="determinate"
        value={percent}
        color={barColor}
        sx={{ flex: 1, height: 5, borderRadius: 2 }}
      />
      <Typography
        variant="caption"
        data-testid="arena-turn-timer-seconds"
        color={isAlert ? 'error.main' : 'text.secondary'}
        sx={{ fontWeight: 700, minWidth: 32, textAlign: 'right' }}
      >
        {seconds} s
      </Typography>
    </Box>
  );
}

export function ArenaScoreHud({
  room,
  myRole,
  turnRemainingMs,
  bubbles,
  isMuted,
  onToggleMute,
}: ArenaScoreHudProps): ReactNode {
  const isPlaying = room.status === 'playing';
  return (
    <Box sx={{ px: 1, pb: 0.5, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
      <Box sx={{ display: 'flex', gap: 1 }}>
        <ArenaPlayerPill
          role="player1"
          pseudo={room.hostPseudo}
          avatarSeed={room.hostAvatar}
          score={room.gameState.scores.player1}
          isActive={isPlaying && room.activePlayer === 'player1'}
          isMe={myRole === 'player1'}
          timeouts={room.consecutiveTimeouts.player1 ?? 0}
          bubble={bubbles.player1}
          isMuted={isMuted}
          onToggleMute={onToggleMute}
        />
        <ArenaPlayerPill
          role="player2"
          pseudo={room.guestPseudo ?? '...'}
          avatarSeed={room.guestAvatar ?? 'cobalt'}
          score={room.gameState.scores.player2}
          isActive={isPlaying && room.activePlayer === 'player2'}
          isMe={myRole === 'player2'}
          timeouts={room.consecutiveTimeouts.player2 ?? 0}
          bubble={bubbles.player2}
          isMuted={isMuted}
          onToggleMute={onToggleMute}
        />
      </Box>
      <ArenaTurnBar room={room} turnRemainingMs={turnRemainingMs} />
    </Box>
  );
}
