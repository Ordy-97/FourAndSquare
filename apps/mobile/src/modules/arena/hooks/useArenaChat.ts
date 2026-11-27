import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ARENA_CHAT_BUBBLE_MS,
  ARENA_CHAT_COOLDOWN_MS,
  type ArenaQuickChatId,
  type PlayerId,
} from '@fourandsquare/game-core';
import type { ArenaChatMessage } from '../model/index.js';
import { resolveArenaTransport } from '../services/resolveTransport.js';
import { loadArenaSession, updateArenaSession } from '../storage/arenaStorage.js';

function useCooldownCountdown(
  cooldownRemainingMs: number,
  lastSentRef: React.RefObject<number>,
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

export function useArenaChat(
  roomId: string | null,
  myRole: PlayerId | null,
  sessionToken: string | null,
) {
  const [bubbles, setBubbles] = useState<Readonly<Record<PlayerId, ArenaChatMessage | null>>>({
    player1: null,
    player2: null,
  });
  const [isMuted, setIsMuted] = useState(false);
  const [cooldownRemainingMs, setCooldownRemainingMs] = useState(0);
  const lastSentRef = useRef<number>(0);

  useEffect(() => {
    void loadArenaSession().then((s) => setIsMuted(s.mutedOpponent));
  }, []);
  useCooldownCountdown(cooldownRemainingMs, lastSentRef, setCooldownRemainingMs);

  const handleIncomingChat = useCallback(
    (msg: ArenaChatMessage) => {
      if (isMuted && myRole && msg.senderRole !== myRole) return;
      setBubbles((prev) => ({ ...prev, [msg.senderRole]: msg }));
      setTimeout(() => {
        setBubbles((prev) =>
          prev[msg.senderRole]?.id === msg.id ? { ...prev, [msg.senderRole]: null } : prev,
        );
      }, ARENA_CHAT_BUBBLE_MS);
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

  const toggleMute = useCallback(async () => {
    const next = !isMuted;
    setIsMuted(next);
    await updateArenaSession({ mutedOpponent: next });
    if (next && myRole) {
      setBubbles((prev) => ({ ...prev, [myRole === 'player1' ? 'player2' : 'player1']: null }));
    }
  }, [isMuted, myRole]);

  return {
    bubbles,
    isMuted,
    cooldownSeconds: Math.ceil(cooldownRemainingMs / 1000),
    handleIncomingChat,
    sendMessage,
    toggleMute,
  };
}
