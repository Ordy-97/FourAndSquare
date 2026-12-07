import { useCallback, useEffect, useState, type ReactNode } from 'react';
import Container from '@mui/material/Container';
import { useLocation, useNavigate, useParams } from 'react-router';
import { clearPendingInviteRoom } from '../../../shared/invite/index.js';
import { markOnlineMatchPlayed } from '../../../shared/tutorial/index.js';
import { useEndGameIllumination } from '../../board/index.js';
import { useEconomy } from '../../economy/index.js';
import type { MatchReadyHandoff } from '../hooks/useArenaLobby.js';
import { useArenaMatch } from '../hooks/useArenaMatch.js';
import { useOnlineStatus } from '../hooks/useOnlineStatus.js';
import { updateArenaSession } from '../storage/arenaStorage.js';
import { MatchLoadingView, PLAY_CONTAINER_SX, PlayMatchBody } from './ArenaPlayBody.js';
import { ArenaPlayOverlays } from './ArenaPlayOverlays.js';

function usePlayBackActions(match: ReturnType<typeof useArenaMatch>, isNewPlayer: boolean) {
  const navigate = useNavigate();
  const onBack = () => {
    const target = match.room?.stakeTier === 'friendly' ? '/online' : '/online?tab=arena';
    void updateArenaSession({ activeRoomCode: null }).then(() =>
      navigate(target, { replace: true }),
    );
  };
  const onDiscoverAdventure = isNewPlayer
    ? () => {
        clearPendingInviteRoom();
        void updateArenaSession({ activeRoomCode: null }).then(() =>
          navigate('/adventure/play/level-1', { replace: true }),
        );
      }
    : undefined;
  return { onBack, onDiscoverAdventure };
}

function extractHandoff(state: unknown, code: string): MatchReadyHandoff | undefined {
  if (!state || typeof state !== 'object' || !('initialRoom' in state)) return undefined;
  const candidate = state as Partial<MatchReadyHandoff>;
  return candidate.initialRoom?.code === code ? (candidate as MatchReadyHandoff) : undefined;
}

function useMarkOnlinePlayed(hasRoom: boolean): void {
  useEffect(() => {
    if (hasRoom) void markOnlineMatchPlayed();
  }, [hasRoom]);
}

function resolveArenaIlluminationConfig(
  room: ReturnType<typeof useArenaMatch>['room'],
  myRole: ReturnType<typeof useArenaMatch>['myRole'],
) {
  const isFinished = room?.status === 'finished';
  const rawWinner = room?.winner;
  const winner = rawWinner === 'player1' || rawWinner === 'player2' ? rawWinner : null;
  const endReason = room?.endReason;
  return {
    isGameOver: Boolean(isFinished),
    winner,
    isVictory: Boolean(winner && winner === myRole),
    immediate: endReason === 'abandon' || endReason === 'forfeitDisconnect',
    resetKey: room?.code ?? '',
  };
}

function useArenaOverlayToggles() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isAbandonOpen, setIsAbandonOpen] = useState(false);
  return {
    isChatOpen,
    isAbandonOpen,
    openChat: () => setIsChatOpen(true),
    closeChat: () => setIsChatOpen(false),
    openAbandon: () => setIsAbandonOpen(true),
    closeAbandon: () => setIsAbandonOpen(false),
  };
}

function ArenaPlayView({
  match,
  isOnline,
  illumination,
  isResultReady,
  onBack,
  onDiscoverAdventure,
}: {
  readonly match: ReturnType<typeof useArenaMatch>;
  readonly isOnline: boolean;
  readonly illumination: ReturnType<typeof useEndGameIllumination>['illumination'];
  readonly isResultReady: boolean;
  readonly onBack: () => void;
  readonly onDiscoverAdventure?: () => void;
}): ReactNode {
  const toggles = useArenaOverlayToggles();
  return (
    <Container maxWidth="xs" disableGutters sx={PLAY_CONTAINER_SX} data-testid="arena-play-screen">
      <PlayMatchBody
        match={match}
        isOnline={isOnline}
        illumination={illumination}
        onOpenChat={toggles.openChat}
        onOpenAbandon={toggles.openAbandon}
      />
      <ArenaPlayOverlays
        match={match}
        isResultReady={isResultReady}
        isChatOpen={toggles.isChatOpen}
        isAbandonOpen={toggles.isAbandonOpen}
        onCloseChat={toggles.closeChat}
        onCloseAbandon={toggles.closeAbandon}
        onBack={onBack}
        onDiscoverAdventure={onDiscoverAdventure}
      />
    </Container>
  );
}

export function ArenaPlayScreen(): ReactNode {
  const { code = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isOnline = useOnlineStatus();
  const handleNav = useCallback(
    (c: string) => void navigate(`/arena/play/${c}`, { replace: true }),
    [navigate],
  );
  const { completedLevels } = useEconomy();
  const match = useArenaMatch(code, handleNav, extractHandoff(location.state, code));
  const { illumination, isModalReady } = useEndGameIllumination(
    resolveArenaIlluminationConfig(match.room, match.myRole),
  );
  useMarkOnlinePlayed(Boolean(match.room));
  const { onBack, onDiscoverAdventure } = usePlayBackActions(
    match,
    Object.keys(completedLevels).length === 0,
  );
  if (!match.room) return <MatchLoadingView errorCode={match.errorCode} />;
  return (
    <ArenaPlayView
      match={match}
      isOnline={isOnline}
      illumination={illumination}
      isResultReady={isModalReady}
      onBack={onBack}
      onDiscoverAdventure={onDiscoverAdventure}
    />
  );
}
