import { useEffect, useRef } from 'react';
import { analyticsService } from '../../../services/analyticsService.js';
import type { ArenaRoom } from '../model/index.js';

export function useTrackArenaMatchStarted(room: ArenaRoom | null): void {
  const trackedRoomIdsRef = useRef<Set<string>>(new Set());
  const prevStatusByRoomRef = useRef<Map<string, ArenaRoom['status']>>(new Map());

  useEffect(() => {
    if (!room) return;
    const prevStatus = prevStatusByRoomRef.current.get(room.id);
    prevStatusByRoomRef.current.set(room.id, room.status);

    if (room.status !== 'playing' || trackedRoomIdsRef.current.has(room.id)) return;
    const isFreshStart = prevStatus === 'ready' || room.movesCount === 0;
    if (!isFreshStart) return;

    trackedRoomIdsRef.current.add(room.id);
    analyticsService.track({
      eventName: 'arena_match_started',
      properties: { stake: room.stakeTier },
    });
  }, [room]);
}
