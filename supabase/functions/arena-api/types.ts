export type PlayerId = 'player1' | 'player2';
export type CellState = 'empty' | 'player1' | 'player2' | 'inactive' | 'neutral';
export type ArenaStakeTierId = 'friendly' | 'discovery' | 'classic' | 'elite';
export type ArenaEndReason =
  | 'gridFull'
  | 'noPotentialSquares'
  | 'targetScoreReached'
  | 'forfeitTimeout'
  | 'forfeitDisconnect'
  | 'abandon';

export interface Point {
  readonly row: number;
  readonly col: number;
}

export interface Square {
  readonly key: string;
  readonly topLeft: Point;
  readonly size: number;
  readonly corners: readonly [Point, Point, Point, Point];
  readonly completedBy: PlayerId;
  readonly isTilted: boolean;
}

export interface ArenaGameState {
  readonly gridSize: number;
  readonly turnSeconds: number;
  readonly targetScore: number;
  readonly cells: readonly (readonly CellState[])[];
  readonly activePlayer: PlayerId;
  readonly movesCount: number;
  readonly scores: Readonly<Record<PlayerId, number>>;
  readonly completedSquares: readonly Square[];
  readonly isGameOver: boolean;
  readonly endReason: ArenaEndReason | null;
  readonly winner: PlayerId | 'draw' | null;
}

export interface StakeTierSpec {
  readonly id: ArenaStakeTierId;
  readonly stake: number;
  readonly pot: number;
  readonly winXpFactor: number;
  readonly lossXpFactor: number;
  readonly drawXpFactor: number;
  readonly minXp: number;
}

export const STAKE_TIERS: Readonly<Record<ArenaStakeTierId, StakeTierSpec>> = {
  friendly: {
    id: 'friendly',
    stake: 0,
    pot: 0,
    winXpFactor: 10,
    lossXpFactor: 5,
    drawXpFactor: 5,
    minXp: 0,
  },
  discovery: {
    id: 'discovery',
    stake: 25,
    pot: 50,
    winXpFactor: 50,
    lossXpFactor: 10,
    drawXpFactor: 25,
    minXp: 0,
  },
  classic: {
    id: 'classic',
    stake: 200,
    pot: 400,
    winXpFactor: 50,
    lossXpFactor: 10,
    drawXpFactor: 25,
    minXp: 0,
  },
  elite: {
    id: 'elite',
    stake: 1000,
    pot: 2000,
    winXpFactor: 75,
    lossXpFactor: 15,
    drawXpFactor: 25,
    minXp: 1000,
  },
};

export const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const CODE_LENGTH = 4;
export const WELCOME_CHEST_COINS = 400;
export const MAX_CONSECUTIVE_TIMEOUTS = 3;
export const RECONNECT_GRACE_SECONDS = 20;
export const CHAT_COOLDOWN_MS = 3000;
export const HEARTBEAT_STALE_MS = 12000;

export const QUICK_CHAT_IDS = [
  'hello',
  'good_luck',
  'thanks',
  'well_played',
  'oops',
  'good_game',
  'bye',
  'play_again',
  'yes',
  'faster',
] as const;

export interface PlayerRow {
  readonly id: string;
  readonly auth_user_id: string | null;
  readonly pseudo: string;
  readonly avatar_seed: string;
  readonly coins: number;
  readonly xp: number;
  readonly rank_points: number;
  readonly welcome_chest_claimed: boolean;
}

export interface RoomRow {
  readonly id: string;
  readonly code: string;
  readonly status: 'waiting' | 'ready' | 'playing' | 'finished' | 'cancelled';
  readonly stake_tier: ArenaStakeTierId;
  readonly stake_amount: number;
  readonly pot_amount: number;
  readonly grid_size: number;
  readonly turn_seconds: number;
  readonly target_score: number;
  readonly host_id: string;
  readonly guest_id: string | null;
  readonly host_pseudo: string;
  readonly host_avatar: string;
  readonly guest_pseudo: string | null;
  readonly guest_avatar: string | null;
  readonly ready_host: boolean;
  readonly ready_guest: boolean;
  readonly state_version: number;
  readonly game_state: ArenaGameState;
  readonly active_player: PlayerId;
  readonly moves_count: number;
  readonly turn_deadline_at: string | null;
  readonly consecutive_timeouts: Record<PlayerId, number>;
  readonly host_last_seen_at: string | null;
  readonly guest_last_seen_at: string | null;
  readonly disconnected_player: PlayerId | null;
  readonly disconnect_deadline_at: string | null;
  readonly end_reason: ArenaEndReason | null;
  readonly winner: PlayerId | 'draw' | null;
  readonly settlement: Record<string, unknown> | null;
  readonly rematch_host_ready: boolean;
  readonly rematch_guest_ready: boolean;
  readonly rematch_room_code: string | null;
  readonly created_at: string;
  readonly updated_at: string;
  readonly finished_at: string | null;
}
