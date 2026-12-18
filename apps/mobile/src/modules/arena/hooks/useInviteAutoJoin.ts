import { useEffect, useRef, useState } from 'react';
import {
  isTerrainClientSupported,
  isValidRoomCode,
  normalizeRoomCode,
} from '@fourandsquare/game-core';
import { APP_VERSION } from '../../../shared/config/index.js';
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

type InviteJoinStatus = 'idle' | 'joining' | 'joined' | 'skipped' | 'error';

function getErrCode(err: unknown): string {
  return err instanceof Error ? err.message : 'ROOM_NOT_AVAILABLE';
}

async function attemptFriendlyJoin(params: {
  readonly code: string;
  readonly joinRoom: (code: string) => Promise<ArenaRoom | null>;
  readonly isActive: () => boolean;
  readonly setError: (err: string | null) => void;
  readonly setStatus: (s: InviteJoinStatus) => void;
}) {
  const joined = await params.joinRoom(params.code);
  if (!params.isActive()) return;
  if (joined) params.setStatus('joined');
  else {
    params.setError('ROOM_NOT_AVAILABLE');
    params.setStatus('error');
  }
}

async function runInviteLookupAndJoin(params: {
  readonly code: string;
  readonly joinRoom: (code: string) => Promise<ArenaRoom | null>;
  readonly isActive: () => boolean;
  readonly setError: (err: string | null) => void;
  readonly setStatus: (s: InviteJoinStatus) => void;
}) {
  try {
    const { preview } = await resolveArenaTransport().previewRoom(params.code);
    if (!params.isActive()) return;
    if (preview.status !== 'waiting') {
      clearPendingInviteRoom();
      params.setError('ROOM_NOT_AVAILABLE');
      params.setStatus('error');
      return;
    }
    if (preview.minAppVersion && !isTerrainClientSupported(preview.minAppVersion, APP_VERSION)) {
      clearPendingInviteRoom();
      params.setStatus('skipped');
      return;
    }
    if (preview.stakeTier === 'friendly') await attemptFriendlyJoin(params);
    else params.setStatus('skipped');
    clearPendingInviteRoom();
  } catch (err) {
    clearPendingInviteRoom();
    if (params.isActive()) {
      params.setError(getErrCode(err));
      params.setStatus('error');
    }
  }
}

export function useInviteAutoJoin(p: UseInviteAutoJoinParams) {
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [status, setStatus] = useState<InviteJoinStatus>('idle');
  const attemptedCodeRef = useRef<string | null>(null);
  const joinRoomRef = useRef(p.joinRoom);
  joinRoomRef.current = p.joinRoom;
  const code = normalizeRoomCode(p.inviteCode ?? '');
  const canTry =
    p.isInviteFlow && isValidRoomCode(code) && p.isOnline && Boolean(p.profile) && !p.activeRoom;
  const willAutoJoin = canTry && status === 'idle';

  useEffect(() => {
    if (!canTry || attemptedCodeRef.current === code) return;
    attemptedCodeRef.current = code;
    let active = true;
    setStatus('joining');
    void runInviteLookupAndJoin({
      code,
      joinRoom: (c) => joinRoomRef.current(c),
      isActive: () => active,
      setError: setInviteError,
      setStatus,
    });
    return () => {
      active = false;
    };
  }, [canTry, code]);

  return {
    inviteError,
    invitePending: status === 'joining' || status === 'joined' || willAutoJoin,
    clearInviteError: () => {
      setInviteError(null);
      setStatus('idle');
    },
  };
}
