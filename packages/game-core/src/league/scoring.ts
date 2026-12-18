import {
  LEAGUE_ACTION_POINTS,
  LEAGUE_DAILY_POINTS_CAP,
  LEAGUE_DIVISIONS,
  LEAGUE_DIVISION_FRAME_IDS,
  LEAGUE_DIVISION_RULES,
  LEAGUE_HOURLY_EVENTS_CAP,
  LEAGUE_HOURLY_POINTS_CAP,
  LEAGUE_MASTER_BADGE_ID,
  LEAGUE_SALON_AI_DAILY_WIN_CAP,
  LEAGUE_SMALL_GROUP_MIN_MEMBERS,
  LEAGUE_SMALL_GROUP_PROMOTION_POINTS,
  LEAGUE_TOP3_COIN_REWARDS,
} from './constants.js';
import type {
  LeagueActionType,
  LeagueCloseOutcome,
  LeagueDivisionId,
  LeagueMemberRankInput,
  LeagueOutcome,
  LeagueZone,
} from './types.js';

export function getActionBasePoints(actionType: LeagueActionType): number {
  return LEAGUE_ACTION_POINTS[actionType];
}

export interface AwardCapContext {
  readonly actionType: LeagueActionType;
  readonly dailyPointsUsed: number;
  readonly hourlyPointsUsed: number;
  readonly hourlyEventsCount: number;
  readonly salonAiWinsToday: number;
}

export function computeCappedAward(ctx: AwardCapContext): number {
  if (ctx.hourlyEventsCount >= LEAGUE_HOURLY_EVENTS_CAP) return 0;
  if (ctx.actionType === 'salon_ai_win' && ctx.salonAiWinsToday >= LEAGUE_SALON_AI_DAILY_WIN_CAP) {
    return 0;
  }
  const base = getActionBasePoints(ctx.actionType);
  const dailyRoom = Math.max(0, LEAGUE_DAILY_POINTS_CAP - ctx.dailyPointsUsed);
  const hourlyRoom = Math.max(0, LEAGUE_HOURLY_POINTS_CAP - ctx.hourlyPointsUsed);
  return Math.min(base, dailyRoom, hourlyRoom);
}

export function sortLeagueMembers<T extends LeagueMemberRankInput>(members: readonly T[]): T[] {
  return [...members].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (a.lastPointsAtMs !== b.lastPointsAtMs) return a.lastPointsAtMs - b.lastPointsAtMs;
    if (a.joinedAtMs !== b.joinedAtMs) return a.joinedAtMs - b.joinedAtMs;
    return a.playerId.localeCompare(b.playerId);
  });
}

export function computeMemberZone(
  rank: number,
  memberCount: number,
  division: LeagueDivisionId,
): LeagueZone {
  if (memberCount < LEAGUE_SMALL_GROUP_MIN_MEMBERS || rank < 1) return 'safe';
  const rule = LEAGUE_DIVISION_RULES[division];
  if (rule.promotionCount > 0 && rank <= rule.promotionCount) return 'promotion';
  if (rule.relegationCount > 0 && rank > memberCount - rule.relegationCount) return 'relegation';
  return 'safe';
}

function shiftDivision(division: LeagueDivisionId, outcome: LeagueOutcome): LeagueDivisionId {
  const idx = LEAGUE_DIVISIONS.indexOf(division);
  if (idx < 0) return 'point';
  if (outcome === 'promoted')
    return LEAGUE_DIVISIONS[Math.min(LEAGUE_DIVISIONS.length - 1, idx + 1)] ?? division;
  if (outcome === 'relegated') return LEAGUE_DIVISIONS[Math.max(0, idx - 1)] ?? division;
  return division;
}

function resolveMemberOutcome(params: {
  readonly rank: number;
  readonly points: number;
  readonly memberCount: number;
  readonly division: LeagueDivisionId;
}): LeagueOutcome {
  const rule = LEAGUE_DIVISION_RULES[params.division];
  if (params.memberCount < LEAGUE_SMALL_GROUP_MIN_MEMBERS) {
    const canPromote =
      rule.promotionCount > 0 && params.points >= LEAGUE_SMALL_GROUP_PROMOTION_POINTS;
    return canPromote ? 'promoted' : 'stayed';
  }
  if (rule.promotionCount > 0 && params.rank <= rule.promotionCount && params.points > 0) {
    return 'promoted';
  }
  if (rule.relegationCount > 0 && params.rank > params.memberCount - rule.relegationCount) {
    return 'relegated';
  }
  return 'stayed';
}

function resolveCloseCosmetics(
  nextDivision: LeagueDivisionId,
  alreadyUnlocked: ReadonlySet<LeagueDivisionId>,
): readonly string[] {
  const rewards: string[] = [];
  if (!alreadyUnlocked.has(nextDivision)) {
    rewards.push(LEAGUE_DIVISION_FRAME_IDS[nextDivision]);
    if (nextDivision === 'maitre') rewards.push(LEAGUE_MASTER_BADGE_ID);
  }
  return rewards;
}

export function computeWeekCloseOutcomes(params: {
  readonly division: LeagueDivisionId;
  readonly members: readonly LeagueMemberRankInput[];
  readonly unlockedByPlayer: ReadonlyMap<string, ReadonlySet<LeagueDivisionId>>;
}): readonly LeagueCloseOutcome[] {
  const sorted = sortLeagueMembers(params.members);
  const memberCount = sorted.length;
  return sorted.map((m, idx) => {
    const finalRank = idx + 1;
    const outcome = resolveMemberOutcome({
      rank: finalRank,
      points: m.points,
      memberCount,
      division: params.division,
    });
    const nextDivision = shiftDivision(params.division, outcome);
    const rewardCoins = m.points > 0 ? (LEAGUE_TOP3_COIN_REWARDS[idx] ?? 0) : 0;
    const already = params.unlockedByPlayer.get(m.playerId) ?? new Set<LeagueDivisionId>();
    return {
      playerId: m.playerId,
      finalRank,
      outcome,
      nextDivision,
      rewardCoins,
      rewardCosmeticIds: resolveCloseCosmetics(nextDivision, already),
    };
  });
}
