export type LeagueDivisionId = 'point' | 'segment' | 'coin' | 'carre' | 'grille' | 'maitre';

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

export type LeagueZone = 'promotion' | 'safe' | 'relegation';

export type LeagueOutcome = 'promoted' | 'stayed' | 'relegated';

export interface DivisionRule {
  readonly id: LeagueDivisionId;
  readonly rankIndex: number;
  readonly promotionCount: number;
  readonly relegationCount: number;
}

export interface ParisWeekInfo {
  readonly weekKey: string;
  readonly parisDayKey: string;
  readonly startsAtIso: string;
  readonly endsAtIso: string;
}

export interface LeagueMemberRankInput {
  readonly playerId: string;
  readonly points: number;
  readonly lastPointsAtMs: number;
  readonly joinedAtMs: number;
}

export interface LeagueCloseOutcome {
  readonly playerId: string;
  readonly finalRank: number;
  readonly outcome: LeagueOutcome;
  readonly nextDivision: LeagueDivisionId;
  readonly rewardCoins: number;
  readonly rewardCosmeticIds: readonly string[];
}
