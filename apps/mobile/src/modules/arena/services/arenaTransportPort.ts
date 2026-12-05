import type { ArenaQuickChatId } from '@fourandsquare/game-core';
import type {
  ArenaBroadcastMove,
  ArenaChatMessage,
  ArenaCreateRoomInput,
  ArenaPlayerProfile,
  ArenaRoom,
  ArenaRoomPreview,
  ArenaSubmitMoveInput,
} from '../model/index.js';

export interface ArenaProfileResponse {
  readonly player: ArenaPlayerProfile;
  readonly sessionToken?: string;
  readonly activeRoom: ArenaRoom | null;
  readonly serverNowMs: number;
}

export interface ArenaRoomResponse {
  readonly room: ArenaRoom;
  readonly player: ArenaPlayerProfile | null;
  readonly recentChat?: readonly ArenaChatMessage[];
  readonly serverNowMs: number;
}

export interface ArenaRoomSubscriptionCallbacks {
  readonly onRoomUpdate: (room: ArenaRoom, serverNowMs?: number) => void;
  readonly onBroadcastMove?: (move: ArenaBroadcastMove) => void;
  readonly onChatMessage: (message: ArenaChatMessage) => void;
  readonly onStatusChange?: (status: 'connected' | 'reconnecting' | 'disconnected') => void;
}

export interface ArenaTransportPort {
  registerProfile(input: {
    readonly pseudo: string;
    readonly avatarSeed: string;
    readonly localCoins: number;
    readonly localXp: number;
    readonly arenaUnlocked?: boolean;
  }): Promise<ArenaProfileResponse>;
  getProfile(sessionToken?: string | null): Promise<ArenaProfileResponse>;
  syncWallet(input: {
    readonly sessionToken?: string | null;
    readonly localXp: number;
    readonly arenaUnlocked?: boolean;
    readonly pseudo?: string;
    readonly avatarSeed?: string;
  }): Promise<ArenaProfileResponse>;
  previewRoom(
    code: string,
  ): Promise<{ readonly preview: ArenaRoomPreview; readonly serverNowMs: number }>;
  createRoom(input: ArenaCreateRoomInput, sessionToken?: string | null): Promise<ArenaRoomResponse>;
  cancelRoom(roomId: string, sessionToken?: string | null): Promise<ArenaRoomResponse>;
  joinRoom(code: string, sessionToken?: string | null): Promise<ArenaRoomResponse>;
  setReady(roomId: string, sessionToken?: string | null): Promise<ArenaRoomResponse>;
  getRoom(code: string, sessionToken?: string | null): Promise<ArenaRoomResponse>;
  submitMove(input: ArenaSubmitMoveInput, sessionToken?: string | null): Promise<ArenaRoomResponse>;
  broadcastMove(roomId: string, code: string, move: ArenaBroadcastMove): void;
  claimTimeout(roomId: string, sessionToken?: string | null): Promise<ArenaRoomResponse>;
  heartbeat(roomId: string, sessionToken?: string | null): Promise<ArenaRoomResponse>;
  abandonMatch(roomId: string, sessionToken?: string | null): Promise<ArenaRoomResponse>;
  requestRematch(roomId: string, sessionToken?: string | null): Promise<ArenaRoomResponse>;
  sendChat(
    roomId: string,
    messageId: ArenaQuickChatId,
    sessionToken?: string | null,
  ): Promise<ArenaChatMessage>;
  subscribeToRoom(
    roomId: string,
    code: string,
    callbacks: ArenaRoomSubscriptionCallbacks,
  ): () => void;
}

export class ArenaTransportError extends Error {
  readonly code: string;

  constructor(code: string, message?: string) {
    super(message ?? code);
    this.code = code;
  }
}

let activeTransport: ArenaTransportPort | null = null;

export function setArenaTransportPort(port: ArenaTransportPort): void {
  activeTransport = port;
}

export function getArenaTransportPort(): ArenaTransportPort {
  const testGlobal = (globalThis as { readonly __FAS_ARENA_TEST_TRANSPORT__?: ArenaTransportPort })
    .__FAS_ARENA_TEST_TRANSPORT__;
  if (testGlobal) return testGlobal;
  if (!activeTransport) {
    throw new ArenaTransportError('TRANSPORT_NOT_INITIALIZED');
  }
  return activeTransport;
}
