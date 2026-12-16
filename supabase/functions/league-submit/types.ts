export type LeagueActionType =
  | 'adventure_win'
  | 'daily_win'
  | 'friendly_win'
  | 'friendly_loss'
  | 'arena_win'
  | 'arena_loss'
  | 'salon_ai_win'
  | 'expedition_stage'
  | 'carnet_tier';

export const LEAGUE_ACTION_POINTS: Readonly<Record<LeagueActionType, number>> = {
  adventure_win: 10,
  daily_win: 15,
  friendly_win: 10,
  friendly_loss: 3,
  arena_win: 15,
  arena_loss: 5,
  salon_ai_win: 5,
  expedition_stage: 10,
  carnet_tier: 5,
};

export interface VerifiedRoomRow {
  readonly id: string;
  readonly status: string;
  readonly stake_tier: string;
  readonly winner: string | null;
  readonly host_auth_user_id: string | null;
  readonly guest_auth_user_id: string | null;
}

export interface SubmitLeagueEventInput {
  readonly playerId: string;
  readonly actionType: LeagueActionType;
  readonly basePoints: number;
  readonly clientEventId: string;
  readonly expectedWeekKey: string | null;
  readonly roomId: string | null;
}

export interface LeagueSubmitRepo {
  findRoomForVerification(roomId: string): Promise<VerifiedRoomRow | null>;
  applyLeagueEvent(input: SubmitLeagueEventInput): Promise<Record<string, unknown>>;
}

export class LeagueSubmitError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(code: string, status = 400, message?: string) {
    super(message ?? code);
    this.code = code;
    this.status = status;
  }
}
