import type { SaveTransferPacket } from '../../save-transfer/index.js';
import type { AccountSessionSnapshot, CloudSaveRecord, CloudSaveSummary } from '../model/types.js';

export interface PlayerProfileUpsert {
  readonly id: string;
  readonly pseudo: string | null;
  readonly avatarSeed: string | null;
  readonly equippedCosmetics: Record<string, unknown>;
  readonly linkedProvider: 'google' | null;
  readonly appVersion: string;
}

export interface CloudSaveUpsertInput {
  readonly playerId: string;
  readonly version: number;
  readonly payload: SaveTransferPacket;
  readonly summary: CloudSaveSummary;
  readonly deviceId: string;
}

export type GoogleLinkOutcome =
  | {
      readonly ok: true;
      readonly redirected: boolean;
      readonly session: AccountSessionSnapshot | null;
    }
  | {
      readonly ok: false;
      readonly reason: 'already_linked_elsewhere' | 'cancelled' | 'error';
      readonly message?: string;
    };

export interface AccountPort {
  getSession(): Promise<AccountSessionSnapshot | null>;
  signInAnonymously(): Promise<AccountSessionSnapshot | null>;
  linkGoogle(redirectTo: string): Promise<GoogleLinkOutcome>;
  signInWithGoogle(redirectTo: string): Promise<GoogleLinkOutcome>;
  signOut(): Promise<void>;
  upsertPlayerProfile(profile: PlayerProfileUpsert): Promise<void>;
  fetchCloudSave(playerId: string): Promise<CloudSaveRecord | null>;
  upsertCloudSave(input: CloudSaveUpsertInput): Promise<string | null>;
}
