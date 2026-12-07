import type { MutableRefObject } from 'react';
import {
  shouldClearPendingMove,
  validateAndProjectOptimisticMove,
  type ArenaBroadcastMove,
  type ArenaPendingMove,
  type ArenaPlayerProfile,
  type ArenaRoom,
} from '../model/index.js';
import { updateArenaSession } from '../storage/arenaStorage.js';
import {
  emitArenaRoomEffects,
  syncArenaWalletOnUpdate,
  type useArenaBoardEffects,
} from './useArenaMatchEffects.js';

export interface OptimisticRefs {
  readonly confirmedRef: MutableRefObject<ArenaRoom | null>;
  readonly pendingRef: MutableRefObject<ArenaPendingMove | null>;
  readonly lastEffectRoomRef: MutableRefObject<ArenaRoom | null>;
  readonly seenMoveIdsRef: MutableRefObject<Set<string>>;
}

function resolveEffectBaseline(
  prevConfirmed: ArenaRoom | null,
  lastEffectRoom: ArenaRoom | null,
  pending: ArenaPendingMove | null,
  next: ArenaRoom,
): ArenaRoom | null {
  if (!prevConfirmed) return null;
  if (!pending || !lastEffectRoom) return prevConfirmed;
  const confirmedCell =
    next.gameState.cells[pending.move.row]?.[pending.move.col] === pending.playerRole;
  return confirmedCell ? lastEffectRoom : prevConfirmed;
}

function syncPendingAndEffects(p: {
  readonly prev: ArenaRoom | null;
  readonly next: ArenaRoom;
  readonly refs: OptimisticRefs;
  readonly effectsHandler: ReturnType<typeof useArenaBoardEffects>['effectsHandler'];
  readonly setPendingMove: (m: ArenaPendingMove | null) => void;
}): void {
  const curPending = p.refs.pendingRef.current;
  const cleared = Boolean(curPending && shouldClearPendingMove(curPending, p.next));
  if (cleared) {
    p.refs.pendingRef.current = null;
    p.setPendingMove(null);
  }
  if (p.prev && p.next.stateVersion > p.prev.stateVersion) {
    const base = resolveEffectBaseline(
      p.prev,
      p.refs.lastEffectRoomRef.current,
      curPending,
      p.next,
    );
    if (base) emitArenaRoomEffects(base, p.next, p.effectsHandler);
  }
  if (!curPending || cleared) p.refs.lastEffectRoomRef.current = p.next;
}

export function reconcileConfirmedRoom(p: {
  readonly next: ArenaRoom;
  readonly code: string;
  readonly refs: OptimisticRefs;
  readonly effectsHandler: ReturnType<typeof useArenaBoardEffects>['effectsHandler'];
  readonly setConfirmedRoom: (r: ArenaRoom) => void;
  readonly setPendingMove: (m: ArenaPendingMove | null) => void;
  readonly onNavigateRoom: (c: string) => void;
  readonly updatedPlayer?: ArenaPlayerProfile | null;
}): void {
  const prev = p.refs.confirmedRef.current;
  if (prev && prev.id !== p.next.id) p.refs.seenMoveIdsRef.current.clear();
  if (prev && prev.id === p.next.id && p.next.stateVersion < prev.stateVersion) return;

  syncPendingAndEffects({
    prev,
    next: p.next,
    refs: p.refs,
    effectsHandler: p.effectsHandler,
    setPendingMove: p.setPendingMove,
  });

  p.refs.confirmedRef.current = p.next;
  p.setConfirmedRoom(p.next);
  void syncArenaWalletOnUpdate(prev, p.next, p.updatedPlayer);
  if (p.next.rematchRoomCode && p.next.rematchRoomCode !== p.code) {
    void updateArenaSession({ activeRoomCode: p.next.rematchRoomCode });
    p.onNavigateRoom(p.next.rematchRoomCode);
  }
}

export function tryApplyPendingMove(p: {
  readonly move: ArenaBroadcastMove;
  readonly origin: 'local' | 'broadcast';
  readonly refs: OptimisticRefs;
  readonly effectsHandler: ReturnType<typeof useArenaBoardEffects>['effectsHandler'];
  readonly setPendingMove: (m: ArenaPendingMove | null) => void;
}): boolean {
  const confirmed = p.refs.confirmedRef.current;
  if (!confirmed || p.refs.pendingRef.current) return false;
  if (p.move.roomId !== confirmed.id || p.move.baseStateVersion !== confirmed.stateVersion) {
    return false;
  }
  if (p.refs.seenMoveIdsRef.current.has(p.move.clientMoveId)) return false;
  const projected = validateAndProjectOptimisticMove(confirmed, p.move.playerRole, p.move.move);
  if (!projected) return false;
  p.refs.seenMoveIdsRef.current.add(p.move.clientMoveId);
  const nextPending: ArenaPendingMove = { ...p.move, origin: p.origin, createdAtMs: Date.now() };
  p.refs.pendingRef.current = nextPending;
  p.setPendingMove(nextPending);
  emitArenaRoomEffects(confirmed, projected.nextRoom, p.effectsHandler);
  p.refs.lastEffectRoomRef.current = projected.nextRoom;
  return true;
}

export function projectDisplayRoom(
  confirmedRoom: ArenaRoom | null,
  pendingMove: ArenaPendingMove | null,
): ArenaRoom | null {
  if (!confirmedRoom || !pendingMove || pendingMove.roomId !== confirmedRoom.id) {
    return confirmedRoom;
  }
  return (
    validateAndProjectOptimisticMove(confirmedRoom, pendingMove.playerRole, pendingMove.move)
      ?.nextRoom ?? confirmedRoom
  );
}
