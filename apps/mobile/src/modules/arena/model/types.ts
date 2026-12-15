import type {
  ArenaEndReason,
  ArenaQuickChatId,
  ArenaSettlement,
  ArenaStakeTierId,
  CellState,
  OnlineTerrainId,
  PlayerId,
  Point,
  Square,
  SquareSizesConfig,
} from '@fourandsquare/game-core';

export interface ArenaPlayerProfile {
  readonly id: string;
  readonly authUserId: string | null;
  readonly pseudo: string;
  readonly avatarSeed: string;
  readonly coins: number;
  readonly xp: number;
  readonly rankPoints: number;
  readonly welcomeChestClaimed: boolean;
  readonly isArenaUnlocked?: boolean;
}

export type ArenaRoomStatus = 'waiting' | 'ready' | 'playing' | 'finished' | 'cancelled';

export interface ArenaRoomPreview {
  readonly code: string;
  readonly status: ArenaRoomStatus;
  readonly stakeTier: ArenaStakeTierId;
  readonly stakeAmount: number;
  readonly potAmount: number;
  readonly gridSize: 5 | 6 | 8 | 9;
  readonly terrainId?: OnlineTerrainId;
  readonly gridRows?: number;
  readonly gridCols?: number;
  readonly squareSizes?: SquareSizesConfig;
  readonly minAppVersion?: string;
  readonly turnSeconds: 10 | 15 | 20;
  readonly targetScore: 0 | 3 | 5 | 10;
  readonly hostPseudo: string;
  readonly hostAvatar: string;
}

export interface ArenaSerializedState {
  readonly gridSize: 5 | 6 | 8 | 9;
  readonly gridRows?: number;
  readonly gridCols?: number;
  readonly squareSizes?: SquareSizesConfig;
  readonly turnSeconds: 10 | 15 | 20;
  readonly targetScore: 0 | 3 | 5 | 10;
  readonly cells: readonly (readonly CellState[])[];
  readonly activePlayer: PlayerId;
  readonly movesCount: number;
  readonly scores: Readonly<Record<PlayerId, number>>;
  readonly completedSquares: readonly Square[];
  readonly isGameOver: boolean;
  readonly endReason: ArenaEndReason | null;
  readonly winner: PlayerId | 'draw' | null;
}

export interface ArenaRoom {
  readonly id: string;
  readonly code: string;
  readonly status: ArenaRoomStatus;
  readonly stakeTier: ArenaStakeTierId;
  readonly stakeAmount: number;
  readonly potAmount: number;
  readonly gridSize: 5 | 6 | 8 | 9;
  readonly terrainId?: OnlineTerrainId;
  readonly gridRows?: number;
  readonly gridCols?: number;
  readonly squareSizes?: SquareSizesConfig;
  readonly minAppVersion?: string;
  readonly turnSeconds: 10 | 15 | 20;
  readonly targetScore: 0 | 3 | 5 | 10;
  readonly hostId: string;
  readonly guestId: string | null;
  readonly hostPseudo: string;
  readonly hostAvatar: string;
  readonly guestPseudo: string | null;
  readonly guestAvatar: string | null;
  readonly readyHost: boolean;
  readonly readyGuest: boolean;
  readonly stateVersion: number;
  readonly gameState: ArenaSerializedState;
  readonly activePlayer: PlayerId;
  readonly movesCount: number;
  readonly turnDeadlineAt: string | null;
  readonly consecutiveTimeouts: Readonly<Record<PlayerId, number>>;
  readonly disconnectedPlayer: PlayerId | null;
  readonly disconnectDeadlineAt: string | null;
  readonly endReason: ArenaEndReason | null;
  readonly winner: PlayerId | 'draw' | null;
  readonly settlement: ArenaSettlement | null;
  readonly rematchHostReady: boolean;
  readonly rematchGuestReady: boolean;
  readonly rematchRoomCode: string | null;
}

export interface ArenaChatMessage {
  readonly id: string;
  readonly roomId: string;
  readonly senderId: string;
  readonly senderRole: PlayerId;
  readonly messageId: ArenaQuickChatId;
  readonly createdAt: string;
}

export interface ArenaLocalSession {
  readonly sessionToken: string | null;
  readonly playerId: string | null;
  readonly pseudo: string;
  readonly avatarSeed: string;
  readonly activeRoomCode: string | null;
  readonly mutedOpponent: boolean;
}

export interface ArenaCreateRoomInput {
  readonly stakeTier: ArenaStakeTierId;
  readonly gridSize: 5 | 6 | 8 | 9;
  readonly terrainId?: OnlineTerrainId;
  readonly gridRows?: number;
  readonly gridCols?: number;
  readonly squareSizes?: SquareSizesConfig;
  readonly turnSeconds: 10 | 15 | 20;
  readonly targetScore: 0 | 3 | 5 | 10;
}

export interface ArenaSubmitMoveInput {
  readonly roomId: string;
  readonly clientMoveId: string;
  readonly move: Point;
}

export interface ArenaBroadcastMove {
  readonly roomId: string;
  readonly clientMoveId: string;
  readonly playerRole: PlayerId;
  readonly move: Point;
  readonly baseStateVersion: number;
}

export interface ArenaPendingMove extends ArenaBroadcastMove {
  readonly origin: 'local' | 'broadcast';
  readonly createdAtMs: number;
}
