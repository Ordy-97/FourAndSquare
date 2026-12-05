import { useEffect, useRef, useState } from 'react';
import { isValidRoomCode, normalizeRoomCode } from '@fourandsquare/game-core';
import { clearPendingInviteRoom } from '../../../shared/invite/index.js';
import type { ArenaPlayerProfile, ArenaRoom } from '../model/index.js';
import { resolveArenaTransport } from '../services/resolveTransport.js';

export interface UseInviteAutoJoinParams {
  readonly isInviteFlow: boolean;
  readonly inviteCode?: string;
  readonly isOnline: boolean;
  readonly profile: ArenaPlayerProfile | null;
  readonly activeRoom: ArenaRoom | null;
  readonly joinRoom: (code: string) => Promise<ArenaRoom | null>;
}

function getErrCode(err: unknown): string {
  return err instanceof Error ? err.message : 'ROOM_NOT_AVAILABLE';
}

async function runInviteLookupAndJoin(params: {
  readonly code: string;
  readonly joinRoom: (code: string) => Promise<ArenaRoom | null>;
  readonly isActive: () => boolean;
  readonly setError: (err: string | null) => void;
}) {
  try {
    const { preview } = await resolveArenaTransport().previewRoom(params.code);
    if (!params.isActive()) return;
    if (preview.status !== 'waiting') {
      clearPendingInviteRoom();
      params.setError('ROOM_NOT_AVAILABLE');
      return;
    }
    if (preview.stakeTier === 'friendly') {
      const joined = await params.joinRoom(params.code);
      if (!joined && params.isActive()) params.setError('ROOM_NOT_AVAILABLE');
    }
    clearPendingInviteRoom();
  } catch (err) {
    clearPendingInviteRoom();
    if (params.isActive()) params.setError(getErrCode(err));
  }
}

export function useInviteAutoJoin(p: UseInviteAutoJoinParams) {
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [attempting, setAttempting] = useState(false);
  const attemptedCodeRef = useRef<string | null>(null);
  const joinRoomRef = useRef(p.joinRoom);
  joinRoomRef.current = p.joinRoom;
  const code = normalizeRoomCode(p.inviteCode ?? '');
  const canTry =
    p.isInviteFlow && isValidRoomCode(code) && p.isOnline && Boolean(p.profile) && !p.activeRoom;

  useEffect(() => {
    if (!canTry || attemptedCodeRef.current === code) return;
    attemptedCodeRef.current = code;
    let active = true;
    setAttempting(true);
    void runInviteLookupAndJoin({
      code,
      joinRoom: (c) => joinRoomRef.current(c),
      isActive: () => active,
      setError: setInviteError,
    }).finally(() => {
      if (active) setAttempting(false);
    });
    return () => {
      active = false;
    };
  }, [canTry, code]);

  return {
    inviteError,
    invitePending: attempting,
    clearInviteError: () => setInviteError(null),
  };
}
