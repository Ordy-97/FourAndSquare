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
import { ArenaAbandonDialog } from './ArenaAbandonDialog.js';
import { ArenaMatchHeader } from './ArenaMatchHeader.js';
import { ArenaQuickChatDrawer } from './ArenaQuickChatDrawer.js';
import { ArenaReconnectBanner } from './ArenaReconnectBanner.js';
import { ArenaResultDialog } from './ArenaResultDialog.js';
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

function MatchPlayOverlays({
  match,
  isChatOpen,
  isAbandonOpen,
  onCloseChat,
  onCloseAbandon,
  onBack,
}: {
  readonly match: ReturnType<typeof useArenaMatch>;
  readonly isChatOpen: boolean;
  readonly isAbandonOpen: boolean;
  readonly onCloseChat: () => void;
  readonly onCloseAbandon: () => void;
  readonly onBack: () => void;
}): ReactNode {
  if (!match.room) return null;
  return (
    <>
      <ArenaQuickChatDrawer
        open={isChatOpen}
        cooldownSeconds={match.chat.cooldownSeconds}
        onClose={onCloseChat}
        onSend={match.chat.sendMessage}
      />
      <ArenaAbandonDialog
        open={isAbandonOpen}
        stakeAmount={match.room.stakeAmount}
        onCancel={onCloseAbandon}
        onConfirm={async () => {
          onCloseAbandon();
          await match.abandonMatch();
        }}
      />
      <ArenaResultDialog
        room={match.room}
        myRole={match.myRole}
        onRequestRematch={match.requestRematch}
        onSendRelanceChat={() => match.chat.sendMessage('play_again')}
        onBackToArena={onBack}
      />
    </>
  );
}

export function ArenaPlayScreen(): ReactNode {
  const { code = '' } = useParams();
  const navigate = useNavigate();
  const isOnline = useOnlineStatus();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isAbandonOpen, setIsAbandonOpen] = useState(false);
  const handleNavigateRoom = useCallback(
    (nextCode: string) => void navigate(`/arena/play/${nextCode}`, { replace: true }),
    [navigate],
  );
  const match = useArenaMatch(code, handleNavigateRoom);
  const gameState = useMemo(() => (match.room ? roomToGameState(match.room) : null), [match.room]);

  if (!match.room || !gameState) return <MatchLoadingView errorCode={match.errorCode} />;

  const isMyTurn = match.myRole !== null && match.room.activePlayer === match.myRole;
  const boardDisabled = match.room.status !== 'playing' || !isMyTurn || !isOnline;

  return (
    <Container maxWidth="xs" disableGutters sx={PLAY_CONTAINER_SX} data-testid="arena-play-screen">
      <ArenaMatchHeader
        room={match.room}
        onOpenChat={() => setIsChatOpen(true)}
        onRequestAbandon={() => setIsAbandonOpen(true)}
      />
      <ArenaScoreHud
        room={match.room}
        myRole={match.myRole}
        turnRemainingMs={match.timers.turnRemainingMs}
        bubbles={match.chat.bubbles}
        isMuted={match.chat.isMuted}
        onToggleMute={() => void match.chat.toggleMute()}
      />
      <ArenaReconnectBanner
        isOnline={isOnline}
        connectionStatus={match.connectionStatus}
        disconnectRemainingSeconds={match.timers.disconnectRemainingSeconds}
      />
      <Box sx={{ flex: 1, minHeight: 0, width: '100%', display: 'flex' }}>
        <BoardCanvas
          key={match.room.code}
          state={gameState}
          onPlay={(pt) => void match.playMove(pt)}
          showAids={true}
          disabled={boardDisabled}
          animations={match.animations}
        />
      </Box>
      <MatchPlayOverlays
        match={match}
        isChatOpen={isChatOpen}
        isAbandonOpen={isAbandonOpen}
        onCloseChat={() => setIsChatOpen(false)}
        onCloseAbandon={() => setIsAbandonOpen(false)}
        onBack={() => {
          void updateArenaSession({ activeRoomCode: null }).then(() =>
            navigate('/arena', { replace: true }),
          );
        }}
      />
    </Container>
  );
}
