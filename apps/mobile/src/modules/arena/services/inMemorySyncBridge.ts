import type { ArenaBroadcastMove, ArenaChatMessage, ArenaPlayerProfile } from '../model/index.js';
import type { InMemoryArenaWorld, InternalRoom } from './inMemoryWorld.js';

interface WorldSnapshot {
  readonly players: [string, ArenaPlayerProfile][];
  readonly tokenToPlayerId: [string, string][];
  readonly rooms: InternalRoom[];
  readonly chatByRoomId: [string, ArenaChatMessage[]][];
  readonly friendlyMatchesByPlayerDay?: [string, number][];
  readonly idSeq: number;
}

interface SyncMessage {
  readonly roomId?: string;
  readonly chat?: ArenaChatMessage;
  readonly broadcastMove?: ArenaBroadcastMove;
  readonly snapshot?: WorldSnapshot;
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
  snap.friendlyMatchesByPlayerDay?.forEach(([k, v]) => {
    const prev = world.friendlyMatchesByPlayerDay.get(k) ?? 0;
    if (v > prev) world.friendlyMatchesByPlayerDay.set(k, v);
  });
  if (snap.idSeq > world.idSeq) world.idSeq = snap.idSeq;
}

function buildSnapshot(world: InMemoryArenaWorld): WorldSnapshot {
  return {
    players: Array.from(world.players.entries()),
    tokenToPlayerId: Array.from(world.tokenToPlayerId.entries()),
    rooms: Array.from(world.roomsById.values()),
    chatByRoomId: Array.from(world.chatByRoomId.entries()),
    friendlyMatchesByPlayerDay: Array.from(world.friendlyMatchesByPlayerDay.entries()),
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

function attachSyncChannel(
  bc: BroadcastChannel,
  world: InMemoryArenaWorld,
  handlers: {
    readonly hydrate: () => void;
    readonly emitLocal: (roomId: string, chat?: ArenaChatMessage) => void;
    readonly emitBroadcastLocal: (roomId: string, move: ArenaBroadcastMove) => void;
  },
): void {
  bc.addEventListener('message', (ev: MessageEvent<SyncMessage>) => {
    if (ev.data?.broadcastMove && ev.data.roomId) {
      handlers.emitBroadcastLocal(ev.data.roomId, ev.data.broadcastMove);
      return;
    }
    if (ev.data?.snapshot) applySnapshotToWorld(world, ev.data.snapshot);
    else handlers.hydrate();
    if (ev.data?.roomId) handlers.emitLocal(ev.data.roomId, ev.data.chat);
  });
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
  const emitBroadcastLocal = (roomId: string, move: ArenaBroadcastMove) => {
    for (const cb of world.listeners.get(roomId) ?? []) cb.onBroadcastMove?.(move);
  };
  const persist = (roomId?: string, chat?: ArenaChatMessage) => {
    const snapshot = buildSnapshot(world);
    writeSnapshot(storageKey, snapshot);
    if (roomId) emitLocal(roomId, chat);
    if (bc && roomId) bc.postMessage({ roomId, chat, snapshot });
  };
  const emitBroadcastMove = (roomId: string, move: ArenaBroadcastMove) => {
    if (bc) bc.postMessage({ roomId, broadcastMove: move });
    else emitBroadcastLocal(roomId, move);
  };
  if (bc) attachSyncChannel(bc, world, { hydrate, emitLocal, emitBroadcastLocal });
  return { hydrate, persist, emitBroadcastMove };
}
