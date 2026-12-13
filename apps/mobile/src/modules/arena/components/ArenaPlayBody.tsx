import { useMemo, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import { BoardCanvas, type BoardIllumination } from '../../board/index.js';
import type { useArenaMatch } from '../hooks/useArenaMatch.js';
import { roomToGameState } from '../model/index.js';
import { ArenaMatchHeader, FloatingChatLane } from './ArenaMatchHeader.js';
import { ArenaReadyDuelView } from './ArenaReadyDuelView.js';
import { ArenaReconnectBanner } from './ArenaReconnectBanner.js';
import { ArenaScoreHud } from './ArenaScoreHud.js';

export const PLAY_CONTAINER_SX = {
  flex: 1,
  minHeight: 0,
  width: '100%',
  maxWidth: { xs: '100%', sm: 440 },
  minWidth: 360,
  mx: 'auto',
  display: 'flex',
  flexDirection: 'column',
  p: 0.5,
  pb: 'calc(var(--safe-area-bottom, 0px) + 4px)',
  overflow: 'hidden',
} as const;

export function MatchLoadingView({ errorCode }: { readonly errorCode: string | null }): ReactNode {
  return (
    <Container maxWidth="xs" disableGutters sx={PLAY_CONTAINER_SX}>
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {errorCode ? <Alert severity="error">{errorCode}</Alert> : <CircularProgress />}
      </Box>
    </Container>
  );
}

function PlayBoardBody({
  match,
  isOnline,
  illumination,
}: {
  readonly match: ReturnType<typeof useArenaMatch>;
  readonly isOnline: boolean;
  readonly illumination?: BoardIllumination | null;
}): ReactNode {
  const gameState = useMemo(() => (match.room ? roomToGameState(match.room) : null), [match.room]);
  if (!match.room || !gameState) return null;
  const disabled =
    match.room.status !== 'playing' ||
    !isOnline ||
    Boolean(match.pendingMove) ||
    match.room.activePlayer !== match.myRole;
  return (
    <Box sx={{ flex: 1, minHeight: 0, width: '100%', display: 'flex' }}>
      <BoardCanvas
        key={match.room.code}
        state={gameState}
        onPlay={(pt) => void match.playMove(pt)}
        showAids={true}
        disabled={disabled}
        pendingPoints={match.pendingPoints}
        animations={match.animations}
        illumination={illumination}
      />
    </Box>
  );
}

export function PlayMatchBody(p: {
  readonly match: ReturnType<typeof useArenaMatch>;
  readonly isOnline: boolean;
  readonly illumination?: BoardIllumination | null;
  readonly onOpenChat: () => void;
  readonly onOpenAbandon: () => void;
}): ReactNode {
  const { room, myRole, timers, chat, connectionStatus, setReady } = p.match;
  if (!room) return null;
  if (room.status === 'ready') {
    return (
      <>
        <ArenaMatchHeader room={room} onRequestAbandon={p.onOpenAbandon} />
        <ArenaReadyDuelView room={room} myRole={myRole} isOnline={p.isOnline} onReady={setReady} />
      </>
    );
  }
  return (
    <>
      <ArenaMatchHeader room={room} onRequestAbandon={p.onOpenAbandon} />
      <ArenaScoreHud
        room={room}
        myRole={myRole}
        turnRemainingMs={timers.turnRemainingMs}
        bubbles={chat.bubbles}
        isMuted={chat.isMuted}
        onToggleMute={() => void chat.toggleMute()}
      />
      <ArenaReconnectBanner
        isOnline={p.isOnline}
        connectionStatus={connectionStatus}
        disconnectRemainingSeconds={timers.disconnectRemainingSeconds}
      />
      {room.status === 'playing' && <FloatingChatLane onOpenChat={p.onOpenChat} />}
      <PlayBoardBody match={p.match} isOnline={p.isOnline} illumination={p.illumination} />
    </>
  );
}
