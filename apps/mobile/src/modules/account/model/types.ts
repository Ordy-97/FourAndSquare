import type { SaveSummary, SaveTransferPacket } from '../../save-transfer/index.js';

export type AccountReminderTrigger = 'chapter1' | 'streak7' | 'leaguePromotion' | 'arenaOpen';

export type AccountAuthStatus = 'idle' | 'anonymous' | 'linked' | 'offline_pending';

export interface AccountLocalState {
  readonly reminderDismissCount: number;
  readonly dismissedTriggers: readonly AccountReminderTrigger[];
  readonly hasLinkedBefore: boolean;
  readonly lastSyncedAt: string | null;
}

export interface CloudSaveSummary {
  readonly xp: number;
  readonly totalStars: number;
  readonly levelReached: number;
  readonly builtTiers: number;
  readonly coins: number;
}

export interface CloudSaveRecord {
  readonly playerId: string;
  readonly version: number;
  readonly payload: SaveTransferPacket;
  readonly summary: CloudSaveSummary;
  readonly deviceId: string;
  readonly updatedAt: string;
}

export interface CloudSaveConflict {
  readonly localSummary: SaveSummary;
  readonly remoteSummary: SaveSummary;
  readonly remotePacket: SaveTransferPacket;
  readonly remoteUpdatedAt: string;
}

export interface AccountSessionSnapshot {
  readonly userId: string;
  readonly isAnonymous: boolean;
  readonly linkedProvider: 'google' | null;
  readonly email: string | null;
}
