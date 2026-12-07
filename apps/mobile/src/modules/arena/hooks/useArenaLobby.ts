import { useCallback, useEffect, useState } from 'react';
import { normalizeRoomCode } from '@fourandsquare/game-core';
import type {
  ArenaCreateRoomInput,
  ArenaPlayerProfile,
  ArenaRoom,
  ArenaRoomPreview,
} from '../model/index.js';
import { resolveArenaTransport } from '../services/resolveTransport.js';
import { updateArenaSession } from '../storage/arenaStorage.js';

export interface MatchReadyHandoff {
  readonly initialRoom: ArenaRoom;
  readonly initialPlayerId?: string | null;
  readonly initialSessionToken?: string | null;
}

interface UseArenaLobbyOptions {
  readonly sessionToken: string | null;
  readonly activeRoom: ArenaRoom | null;
  readonly setActiveRoom: (room: ArenaRoom | null) => void;
  readonly onPlayerUpdate: (player: ArenaPlayerProfile) => Promise<void>;
  readonly onMatchReady: (code: string, handoff?: MatchReadyHandoff) => void;
}

function useWaitingRoomSub(
  activeRoom: ArenaRoom | null,
  setActiveRoom: (r: ArenaRoom | null) => void,
  onMatchReady: (c: string, handoff?: MatchReadyHandoff) => void,
) {
  useEffect(() => {
    if (!activeRoom || activeRoom.status !== 'waiting') return;
    return resolveArenaTransport().subscribeToRoom(activeRoom.id, activeRoom.code, {
      onRoomUpdate: (nextRoom) => {
        setActiveRoom(nextRoom);
        if (nextRoom.status === 'ready' || nextRoom.status === 'playing') {
          onMatchReady(nextRoom.code, { initialRoom: nextRoom });
        }
      },
      onChatMessage: () => undefined,
    });
  }, [activeRoom, onMatchReady, setActiveRoom]);
}

function useRunLobbyAction() {
  const [busy, setBusy] = useState(false);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const runAction = useCallback(
    async <T>(fn: () => Promise<T>, fallbackErr: string): Promise<T | null> => {
      setBusy(true);
      setErrorCode(null);
      try {
        return await fn();
      } catch (err) {
        setErrorCode(err instanceof Error ? err.message : fallbackErr);
        return null;
      } finally {
        setBusy(false);
      }
    },
    [],
  );
  return { busy, errorCode, setErrorCode, runAction };
}

function useRoomLifecycleActions(
  opts: UseArenaLobbyOptions,
  runAction: <T>(fn: () => Promise<T>, err: string) => Promise<T | null>,
) {
  const { sessionToken, activeRoom, setActiveRoom, onPlayerUpdate } = opts;
  const createRoom = useCallback(
    (input: ArenaCreateRoomInput) =>
      runAction(async () => {
        const res = await resolveArenaTransport().createRoom(input, sessionToken);
        if (res.player) await onPlayerUpdate(res.player);
        await updateArenaSession({ activeRoomCode: res.room.code });
        setActiveRoom(res.room);
        return res.room;
      }, 'CREATE_FAILED'),
    [onPlayerUpdate, runAction, sessionToken, setActiveRoom],
  );

  const cancelRoom = useCallback(async () => {
    if (!activeRoom) return;
    await runAction(async () => {
      const res = await resolveArenaTransport().cancelRoom(activeRoom.id, sessionToken);
      if (res.player) await onPlayerUpdate(res.player);
      await updateArenaSession({ activeRoomCode: null });
      setActiveRoom(null);
    }, 'CANCEL_FAILED');
  }, [activeRoom, onPlayerUpdate, runAction, sessionToken, setActiveRoom]);

  return { createRoom, cancelRoom };
}

export function useArenaLobby(options: UseArenaLobbyOptions) {
  const { sessionToken, setActiveRoom, onPlayerUpdate, onMatchReady } = options;
  const [preview, setPreview] = useState<ArenaRoomPreview | null>(null);
  const { busy, errorCode, setErrorCode, runAction } = useRunLobbyAction();
  useWaitingRoomSub(options.activeRoom, setActiveRoom, onMatchReady);
  const { createRoom, cancelRoom } = useRoomLifecycleActions(options, runAction);

  const lookupRoom = useCallback(
    (raw: string) =>
      runAction(async () => {
        const res = await resolveArenaTransport().previewRoom(normalizeRoomCode(raw));
        setPreview(res.preview);
        return res.preview;
      }, 'ROOM_NOT_FOUND'),
    [runAction],
  );

  const joinRoom = useCallback(
    (raw: string) =>
      runAction(async () => {
        const res = await resolveArenaTransport().joinRoom(normalizeRoomCode(raw), sessionToken);
        if (res.player) await onPlayerUpdate(res.player);
        await updateArenaSession({ activeRoomCode: res.room.code });
        setActiveRoom(res.room);
        onMatchReady(res.room.code, {
          initialRoom: res.room,
          initialPlayerId: res.player?.id ?? null,
          initialSessionToken: sessionToken,
        });
        return res.room;
      }, 'JOIN_FAILED'),
    [onMatchReady, onPlayerUpdate, runAction, sessionToken, setActiveRoom],
  );

  const clearPreview = useCallback(() => {
    setPreview(null);
    setErrorCode(null);
  }, [setErrorCode]);
  return { preview, busy, errorCode, createRoom, cancelRoom, lookupRoom, joinRoom, clearPreview };
}
