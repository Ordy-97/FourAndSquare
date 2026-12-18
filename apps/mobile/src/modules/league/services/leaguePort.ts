import type { LeagueActionType, LeagueDivisionId } from '@fourandsquare/game-core';
import type { LeagueDashboard } from '../model/schema.js';

export interface LeagueSubmitInput {
  readonly actionType: LeagueActionType;
  readonly clientEventId: string;
  readonly expectedWeekKey: string | null;
  readonly roomId: string | null;
}

export type LeagueSubmitResult =
  | {
      readonly ok: true;
      readonly duplicate: boolean;
      readonly joinedNewGroup: boolean;
      readonly weekKey: string;
      readonly division: LeagueDivisionId;
      readonly awardedPoints: number;
      readonly totalPoints: number;
    }
  | {
      readonly ok: false;
      readonly reason: 'week_closed' | 'rejected' | 'network_error';
    };

export interface LeaguePort {
  submitEvent(input: LeagueSubmitInput): Promise<LeagueSubmitResult>;
  fetchDashboard(): Promise<LeagueDashboard | null>;
  acknowledgeResult(memberId: string): Promise<boolean>;
}
