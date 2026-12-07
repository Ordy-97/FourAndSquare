import type { ReactNode } from 'react';
import { useArenaMatch } from '../hooks/useArenaMatch.js';
import { ArenaAbandonDialog } from './ArenaAbandonDialog.js';
import { ArenaQuickChatDrawer } from './ArenaQuickChatDrawer.js';
import { ArenaResultDialog } from './ArenaResultDialog.js';

export interface ArenaPlayOverlaysProps {
  readonly match: ReturnType<typeof useArenaMatch>;
  readonly isResultReady?: boolean;
  readonly isChatOpen: boolean;
  readonly isAbandonOpen: boolean;
  readonly onCloseChat: () => void;
  readonly onCloseAbandon: () => void;
  readonly onBack: () => void;
  readonly onDiscoverAdventure?: () => void;
}

export function ArenaPlayOverlays(p: ArenaPlayOverlaysProps): ReactNode {
  const { room, myRole, chat, abandonMatch, requestRematch } = p.match;
  if (!room) return null;
  const confirmAbandon = async () => {
    p.onCloseAbandon();
    await abandonMatch();
  };
  return (
    <>
      <ArenaQuickChatDrawer
        open={p.isChatOpen}
        cooldownSeconds={chat.cooldownSeconds}
        onClose={p.onCloseChat}
        onSend={chat.sendMessage}
      />
      <ArenaAbandonDialog
        open={p.isAbandonOpen}
        stakeAmount={room.stakeAmount}
        onCancel={p.onCloseAbandon}
        onConfirm={confirmAbandon}
      />
      <ArenaResultDialog
        room={room}
        myRole={myRole}
        isResultReady={p.isResultReady}
        bubbles={chat.bubbles}
        onRequestRematch={requestRematch}
        onSendRelanceChat={() => chat.sendMessage('play_again')}
        onBackToArena={p.onBack}
        onDiscoverAdventure={p.onDiscoverAdventure}
      />
    </>
  );
}
