import { ARENA_RECONNECT_GRACE_SECONDS, type PlayerId } from './inMemoryStateBridge.js';
import { settleInMemoryRoom, type InMemoryArenaWorld, type InternalRoom } from './inMemoryWorld.js';

function resolveHeartbeatDisconnect(room: InternalRoom, role: PlayerId, nowMs: number) {
  const oppRole: PlayerId = role === 'player1' ? 'player2' : 'player1';
  const oppLastSeen = oppRole === 'player1' ? room.hostLastSeenMs : room.guestLastSeenMs;
  const clearingSelf = room.disconnectedPlayer === role;
  let dcPlayer = clearingSelf ? null : room.disconnectedPlayer;
  let dcDeadline = clearingSelf ? null : room.disconnectDeadlineAt;
  if (oppLastSeen !== null && nowMs - oppLastSeen >= 12000 && !dcPlayer) {
    dcPlayer = oppRole;
    dcDeadline = new Date(nowMs + ARENA_RECONNECT_GRACE_SECONDS * 1000).toISOString();
  }
  return { dcPlayer, dcDeadline };
}

export function executeInMemoryHeartbeat(
  world: InMemoryArenaWorld,
  room: InternalRoom,
  role: PlayerId,
  nowMs: number,
): InternalRoom {
  if (room.status !== 'playing') return room;
  const { dcPlayer, dcDeadline } = resolveHeartbeatDisconnect(room, role, nowMs);
  if (dcPlayer && dcDeadline && nowMs >= Date.parse(dcDeadline)) {
    const winner: PlayerId = dcPlayer === 'player1' ? 'player2' : 'player1';
    return settleInMemoryRoom({
      world,
      room,
      winner,
      reason: 'forfeitDisconnect',
      nextState: room.gameState,
      timeouts: room.consecutiveTimeouts,
    });
  }
  const next: InternalRoom = {
    ...room,
    hostLastSeenMs: role === 'player1' ? nowMs : room.hostLastSeenMs,
    guestLastSeenMs: role === 'player2' ? nowMs : room.guestLastSeenMs,
    disconnectedPlayer: dcPlayer,
    disconnectDeadlineAt: dcDeadline,
  };
  world.roomsById.set(next.id, next);
  world.roomsByCode.set(next.code, next);
  return next;
}
