import { useCallback, useMemo, useState, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import { useNavigate, useParams } from 'react-router';
import { BoardCanvas } from '../../board/index.js';
import { roomToGameState } from '../model/index.js';
import { useArenaMatch } from '../hooks/useArenaMatch.js';
import { useOnlineStatus } from '../hooks/useOnlineStatus.js';
import { updateArenaSession } from '../storage/arenaStorage.js';
import { ArenaMatchHeader } from './ArenaMatchHeader.js';
import { ArenaPlayOverlays } from './ArenaPlayOverlays.js';
import { ArenaReconnectBanner } from './ArenaReconnectBanner.js';
import { ArenaScoreHud } from './ArenaScoreHud.js';

const PLAY_CONTAINER_SX = {
  flex: 1,
  minHeight: 0,
  width: '100%',
  maxWidth: { xs: '100%', sm: 440 },
  minWidth: 360,
  mx: 'auto',
  display: 'flex',
  flexDirection: 'column',
  p: 0.5,
  overflow: 'hidden',
} as const;

function MatchLoadingView({ errorCode }: { readonly errorCode: string | null }): ReactNode {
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
}: {
  readonly match: ReturnType<typeof useArenaMatch>;
  readonly isOnline: boolean;
}): ReactNode {
  const gameState = useMemo(() => (match.room ? roomToGameState(match.room) : null), [match.room]);
  if (!match.room || !gameState) return null;
  const disabled =
    match.room.status !== 'playing' || !isOnline || match.room.activePlayer !== match.myRole;
  return (
    <Box sx={{ flex: 1, minHeight: 0, width: '100%', display: 'flex' }}>
      <BoardCanvas
        key={match.room.code}
        state={gameState}
        onPlay={(pt) => void match.playMove(pt)}
        showAids={true}
        disabled={disabled}
        animations={match.animations}
      />
    </Box>
  );
}

export function ArenaPlayScreen(): ReactNode {
  const { code = '' } = useParams();
  const navigate = useNavigate();
  const isOnline = useOnlineStatus();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isAbandonOpen, setIsAbandonOpen] = useState(false);
  const handleNav = useCallback(
    (c: string) => void navigate(`/arena/play/${c}`, { replace: true }),
    [navigate],
  );
  const match = useArenaMatch(code, handleNav);
  if (!match.room) return <MatchLoadingView errorCode={match.errorCode} />;
  const { room, myRole, timers, chat, connectionStatus } = match;
  const hudProps = {
    room,
    myRole,
    turnRemainingMs: timers.turnRemainingMs,
    bubbles: chat.bubbles,
    isMuted: chat.isMuted,
    onToggleMute: () => void chat.toggleMute(),
  };
  const overlayProps = {
    match,
    isChatOpen,
    isAbandonOpen,
    onCloseChat: () => setIsChatOpen(false),
    onCloseAbandon: () => setIsAbandonOpen(false),
    onBack: () =>
      void updateArenaSession({ activeRoomCode: null }).then(() =>
        navigate('/arena', { replace: true }),
      ),
  };
  return (
    <Container maxWidth="xs" disableGutters sx={PLAY_CONTAINER_SX} data-testid="arena-play-screen">
      <ArenaMatchHeader
        room={room}
        onOpenChat={() => setIsChatOpen(true)}
        onRequestAbandon={() => setIsAbandonOpen(true)}
      />
      <ArenaScoreHud {...hudProps} />
      <ArenaReconnectBanner
        isOnline={isOnline}
        connectionStatus={connectionStatus}
        disconnectRemainingSeconds={timers.disconnectRemainingSeconds}
      />
      <PlayBoardBody match={match} isOnline={isOnline} />
      <ArenaPlayOverlays {...overlayProps} />
    </Container>
  );
}
