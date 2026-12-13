import { useEffect, useRef } from 'react';
import { detectMotifs, type GameState, type PlayerId } from '@fourandsquare/game-core';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { useMotifsStore } from '../../motifs/index.js';
import { roomToGameState, type ArenaRoom } from '../model/index.js';

export function useArenaMotifRecording(
  confirmedRoom: ArenaRoom | null,
  myRole: PlayerId | null,
): void {
  const snapshotsRef = useRef<{ roomId: string; versions: Map<number, GameState> }>({
    roomId: '',
    versions: new Map(),
  });
  const recordedRoomRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isFeatureEnabled('motifs') || !confirmedRoom) return;
    if (snapshotsRef.current.roomId !== confirmedRoom.id) {
      snapshotsRef.current = { roomId: confirmedRoom.id, versions: new Map() };
      recordedRoomRef.current = null;
    }
    const gs = roomToGameState(confirmedRoom);
    snapshotsRef.current.versions.set(confirmedRoom.stateVersion, gs);

    if (confirmedRoom.status !== 'finished' || !myRole) return;
    if (recordedRoomRef.current === confirmedRoom.id) return;
    recordedRoomRef.current = confirmedRoom.id;

    const ordered = [...snapshotsRef.current.versions.entries()]
      .sort(([a], [b]) => a - b)
      .map(([, state]) => state);
    const history = ordered.slice(0, -1);
    const detected = detectMotifs(history, gs, { localPlayer: myRole, bonusUsed: [] });
    if (detected.length > 0) {
      void useMotifsStore
        .getState()
        .recordMatchMotifs(detected, `arena:${confirmedRoom.id}`, { mode: 'arena' });
    }
  }, [confirmedRoom, myRole]);
}
