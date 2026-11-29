import type { ArenaChatMessage, ArenaPlayerProfile } from '../model/index.js';
import type { InMemoryArenaWorld, InternalRoom } from './inMemoryWorld.js';

interface WorldSnapshot {
  readonly players: [string, ArenaPlayerProfile][];
  readonly tokenToPlayerId: [string, string][];
  readonly rooms: InternalRoom[];
  readonly chatByRoomId: [string, ArenaChatMessage[]][];
  readonly idSeq: number;
}

function applySnapshotToWorld(world: InMemoryArenaWorld, snap: WorldSnapshot): void {
  snap.players.forEach(([k, v]) => world.players.set(k, v));
  snap.tokenToPlayerId.forEach(([k, v]) => world.tokenToPlayerId.set(k, v));
  snap.rooms.forEach((r) => {
    const existing = world.roomsById.get(r.id);
    if (existing && existing.stateVersion > r.stateVersion) return;
    world.roomsById.set(r.id, r);
    world.roomsByCode.set(r.code, r);
  });
  snap.chatByRoomId.forEach(([k, v]) => world.chatByRoomId.set(k, v));
  if (snap.idSeq > world.idSeq) world.idSeq = snap.idSeq;
}

function buildSnapshot(world: InMemoryArenaWorld): WorldSnapshot {
  return {
    players: Array.from(world.players.entries()),
    tokenToPlayerId: Array.from(world.tokenToPlayerId.entries()),
    rooms: Array.from(world.roomsById.values()),
    chatByRoomId: Array.from(world.chatByRoomId.entries()),
    idSeq: world.idSeq,
  };
}

function readSnapshot(storageKey: string | null): WorldSnapshot | null {
  if (!storageKey || typeof localStorage === 'undefined') return null;
  const raw = localStorage.getItem(storageKey);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as WorldSnapshot;
  } catch {
    return null;
  }
}

function writeSnapshot(storageKey: string | null, snap: WorldSnapshot): void {
  if (!storageKey || typeof localStorage === 'undefined') return;
  localStorage.setItem(storageKey, JSON.stringify(snap));
}

export function createWorldSyncBridge(world: InMemoryArenaWorld, channelName?: string) {
  const storageKey = channelName ? `fas_inmem_arena_world_${channelName}` : null;
  const bc =
    channelName && typeof BroadcastChannel !== 'undefined'
      ? new BroadcastChannel(channelName)
      : null;

  const hydrate = () => {
    const snap = readSnapshot(storageKey);
    if (snap) applySnapshotToWorld(world, snap);
  };
  const emitLocal = (roomId: string, chat?: ArenaChatMessage) => {
    const subs = world.listeners.get(roomId);
    const room = world.roomsById.get(roomId);
    if (!subs || !room) return;
    for (const cb of subs) {
      cb.onRoomUpdate(room);
      if (chat) cb.onChatMessage(chat);
    }
  };
  const persist = (roomId?: string, chat?: ArenaChatMessage) => {
    const snapshot = buildSnapshot(world);
    writeSnapshot(storageKey, snapshot);
    if (roomId) emitLocal(roomId, chat);
    if (bc && roomId) bc.postMessage({ roomId, chat, snapshot });
  };

  if (bc) {
    bc.addEventListener(
      'message',
      (
        ev: MessageEvent<{ roomId?: string; chat?: ArenaChatMessage; snapshot?: WorldSnapshot }>,
      ) => {
        if (ev.data?.snapshot) applySnapshotToWorld(world, ev.data.snapshot);
        else hydrate();
        if (ev.data?.roomId) emitLocal(ev.data.roomId, ev.data.chat);
      },
    );
  }
  return { hydrate, persist };
}
