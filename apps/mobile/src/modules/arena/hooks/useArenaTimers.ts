import { useEffect, useRef, useState } from 'react';
import type { ArenaRoom } from '../model/index.js';
import { resolveArenaTransport } from '../services/resolveTransport.js';

interface UseArenaTimersOptions {
  readonly room: ArenaRoom | null;
  readonly sessionToken: string | null;
  readonly serverOffsetMs: number;
  readonly isMovePending?: boolean;
  readonly onRoomSync: (room: ArenaRoom, serverNowMs: number) => void;
}

const TICK_MS = 250;
const HEARTBEAT_MS = 5000;

function triggerClaimTimeout(
  roomId: string,
  token: string | null,
  onSync: (r: ArenaRoom, now: number) => void,
) {
  void resolveArenaTransport()
    .claimTimeout(roomId, token)
    .then((res) => onSync(res.room, res.serverNowMs))
    .catch(() => undefined);
}

function computeTickValues(room: ArenaRoom, serverOffsetMs: number) {
  const serverNow = Date.now() + serverOffsetMs;
  const turnRem = room.turnDeadlineAt
    ? Math.max(0, Date.parse(room.turnDeadlineAt) - serverNow)
    : 0;
  const dcRem =
    room.disconnectedPlayer && room.disconnectDeadlineAt
      ? Math.max(0, Math.ceil((Date.parse(room.disconnectDeadlineAt) - serverNow) / 1000))
      : null;
  return { turnRem, dcRem };
}

function useHeartbeatPoll(
  room: ArenaRoom | null,
  sessionToken: string | null,
  onRoomSync: (r: ArenaRoom, now: number) => void,
) {
  useEffect(() => {
    if (!room || room.status !== 'playing' || !sessionToken) return;
    const id = setInterval(() => {
      void resolveArenaTransport()
        .heartbeat(room.id, sessionToken)
        .then((res) => onRoomSync(res.room, res.serverNowMs))
        .catch(() => undefined);
    }, HEARTBEAT_MS);
    return () => clearInterval(id);
  }, [onRoomSync, room, sessionToken]);
}

export function useArenaTimers({
  room,
  sessionToken,
  serverOffsetMs,
  isMovePending = false,
  onRoomSync,
}: UseArenaTimersOptions) {
  const [turnRemainingMs, setTurnRemainingMs] = useState(0);
  const [disconnectRemainingSeconds, setDisconnectRemainingSeconds] = useState<number | null>(null);
  const claimedKeyRef = useRef<string | null>(null);
  useHeartbeatPoll(room, sessionToken, onRoomSync);

  useEffect(() => {
    if (!room || room.status !== 'playing') {
      setTurnRemainingMs(0);
      setDisconnectRemainingSeconds(null);
      return;
    }
    const tick = () => {
      const { turnRem, dcRem } = computeTickValues(room, serverOffsetMs);
      if (!isMovePending) setTurnRemainingMs(turnRem);
      setDisconnectRemainingSeconds(dcRem);
      const key = `${room.stateVersion}:${room.turnDeadlineAt ?? ''}`;
      const turnExpired = !isMovePending && Boolean(room.turnDeadlineAt && turnRem <= 0);
      if ((turnExpired || dcRem === 0) && claimedKeyRef.current !== key) {
        claimedKeyRef.current = key;
        triggerClaimTimeout(room.id, sessionToken, onRoomSync);
      }
    };
    tick();
    const id = setInterval(tick, TICK_MS);
    return () => clearInterval(id);
  }, [isMovePending, onRoomSync, room, serverOffsetMs, sessionToken]);

  return { turnRemainingMs, disconnectRemainingSeconds };
}
