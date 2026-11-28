import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from 'react';
import {
  ARENA_CHAT_BUBBLE_MS,
  ARENA_CHAT_COOLDOWN_MS,
  type ArenaQuickChatId,
  type PlayerId,
} from '@fourandsquare/game-core';
import type { ArenaChatMessage } from '../model/index.js';
import { resolveArenaTransport } from '../services/resolveTransport.js';
import { loadArenaSession, updateArenaSession } from '../storage/arenaStorage.js';

type BubblesState = Readonly<Record<PlayerId, ArenaChatMessage | null>>;

function useCooldownCountdown(
  cooldownRemainingMs: number,
  lastSentRef: RefObject<number>,
  setCooldownRemainingMs: (ms: number) => void,
) {
  useEffect(() => {
    if (cooldownRemainingMs <= 0) return;
    const timer = setInterval(() => {
      setCooldownRemainingMs(
        Math.max(0, ARENA_CHAT_COOLDOWN_MS - (Date.now() - lastSentRef.current)),
      );
    }, 200);
    return () => clearInterval(timer);
  }, [cooldownRemainingMs, lastSentRef, setCooldownRemainingMs]);
}

function useMuteToggle(
  myRole: PlayerId | null,
  setBubbles: Dispatch<SetStateAction<BubblesState>>,
) {
  const [isMuted, setIsMuted] = useState(false);
  useEffect(() => {
    void loadArenaSession().then((s) => setIsMuted(s.mutedOpponent));
  }, []);

  const toggleMute = useCallback(async () => {
    const next = !isMuted;
    setIsMuted(next);
    await updateArenaSession({ mutedOpponent: next });
    if (next && myRole) {
      setBubbles((prev) => ({ ...prev, [myRole === 'player1' ? 'player2' : 'player1']: null }));
    }
  }, [isMuted, myRole, setBubbles]);

  return { isMuted, toggleMute };
}

function scheduleBubbleAutoHide(
  msg: ArenaChatMessage,
  setBubbles: Dispatch<SetStateAction<BubblesState>>,
) {
  setBubbles((prev) => ({ ...prev, [msg.senderRole]: msg }));
  setTimeout(() => {
    setBubbles((prev) =>
      prev[msg.senderRole]?.id === msg.id ? { ...prev, [msg.senderRole]: null } : prev,
    );
  }, ARENA_CHAT_BUBBLE_MS);
}

export function useArenaChat(
  roomId: string | null,
  myRole: PlayerId | null,
  sessionToken: string | null,
) {
  const [bubbles, setBubbles] = useState<BubblesState>({ player1: null, player2: null });
  const [cooldownRemainingMs, setCooldownRemainingMs] = useState(0);
  const lastSentRef = useRef<number>(0);
  const { isMuted, toggleMute } = useMuteToggle(myRole, setBubbles);
  useCooldownCountdown(cooldownRemainingMs, lastSentRef, setCooldownRemainingMs);

  const handleIncomingChat = useCallback(
    (msg: ArenaChatMessage) => {
      if (!isMuted || !myRole || msg.senderRole === myRole) scheduleBubbleAutoHide(msg, setBubbles);
    },
    [isMuted, myRole],
  );

  const sendMessage = useCallback(
    async (messageId: ArenaQuickChatId) => {
      if (!roomId || !sessionToken || Date.now() - lastSentRef.current < ARENA_CHAT_COOLDOWN_MS)
        return;
      lastSentRef.current = Date.now();
      setCooldownRemainingMs(ARENA_CHAT_COOLDOWN_MS);
      try {
        handleIncomingChat(await resolveArenaTransport().sendChat(roomId, messageId, sessionToken));
      } catch {
        /* ignore */
      }
    },
    [handleIncomingChat, roomId, sessionToken],
  );

  return {
    bubbles,
    isMuted,
    cooldownSeconds: Math.ceil(cooldownRemainingMs / 1000),
    handleIncomingChat,
    sendMessage,
    toggleMute,
  };
}
