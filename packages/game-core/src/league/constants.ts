import type { DivisionRule, LeagueActionType, LeagueDivisionId } from './types.js';

export const LEAGUE_DIVISIONS: readonly LeagueDivisionId[] = [
  'point',
  'segment',
  'coin',
  'carre',
  'grille',
  'maitre',
] as const;

export const LEAGUE_ACTION_TYPES: readonly LeagueActionType[] = [
  'adventure_win',
  'daily_win',
  'friendly_win',
  'friendly_loss',
  'arena_win',
  'arena_loss',
  'salon_ai_win',
  'expedition_stage',
  'carnet_tier',
] as const;

export const LEAGUE_DIVISION_RULES: Readonly<Record<LeagueDivisionId, DivisionRule>> = {
  point: { id: 'point', rankIndex: 0, promotionCount: 5, relegationCount: 0 },
  segment: { id: 'segment', rankIndex: 1, promotionCount: 5, relegationCount: 3 },
  coin: { id: 'coin', rankIndex: 2, promotionCount: 5, relegationCount: 3 },
  carre: { id: 'carre', rankIndex: 3, promotionCount: 5, relegationCount: 3 },
  grille: { id: 'grille', rankIndex: 4, promotionCount: 3, relegationCount: 3 },
  maitre: { id: 'maitre', rankIndex: 5, promotionCount: 0, relegationCount: 3 },
};

export const TODO_SPEC_LEAGUE_SCORING_SCALE =
  'TODO(spec): calibrate league action points after 2 weeks of live telemetry' as const;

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

export const LEAGUE_DAILY_POINTS_CAP = 300 as const;
export const LEAGUE_SALON_AI_DAILY_WIN_CAP = 10 as const;
export const TODO_SPEC_LEAGUE_HOURLY_CAPS =
  'TODO(spec): validate hourly anti-abuse cap (150 pts / 30 events per hour)' as const;
export const LEAGUE_HOURLY_POINTS_CAP = 150 as const;
export const LEAGUE_HOURLY_EVENTS_CAP = 30 as const;

export const LEAGUE_GROUP_MAX_MEMBERS = 20 as const;
export const LEAGUE_SMALL_GROUP_MIN_MEMBERS = 8 as const;
export const TODO_SPEC_LEAGUE_SMALL_GROUP_PROMOTION_POINTS = 100 as const;
export const LEAGUE_SMALL_GROUP_PROMOTION_POINTS = TODO_SPEC_LEAGUE_SMALL_GROUP_PROMOTION_POINTS;

export const TODO_SPEC_LEAGUE_TOP3_COINS = [150, 100, 60] as const;
export const LEAGUE_TOP3_COIN_REWARDS = TODO_SPEC_LEAGUE_TOP3_COINS;

export const LEAGUE_DIVISION_FRAME_IDS: Readonly<Record<LeagueDivisionId, string>> = {
  point: 'frame_league_point',
  segment: 'frame_league_segment',
  coin: 'frame_league_coin',
  carre: 'frame_league_carre',
  grille: 'frame_league_grille',
  maitre: 'frame_league_maitre',
};

export const LEAGUE_MASTER_BADGE_ID = 'badge_league_maitre' as const;
export const LEAGUE_SUNDAY_ALERT_HOUR_PARIS = 18 as const;
export const LEAGUE_SUNDAY_ALERT_PROMOTION_GAP = 30 as const;
