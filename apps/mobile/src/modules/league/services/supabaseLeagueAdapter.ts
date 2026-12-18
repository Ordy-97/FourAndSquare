import { FunctionRegion } from '@supabase/supabase-js';
import { z } from 'zod';
import { supabase } from '../../../services/supabaseClient.js';
import {
  leagueDashboardSchema,
  leagueDivisionSchema,
  type LeagueDashboard,
} from '../model/schema.js';
import type { LeaguePort, LeagueSubmitInput, LeagueSubmitResult } from './leaguePort.js';

const submitSuccessSchema = z.object({
  ok: z.literal(true),
  duplicate: z.boolean().default(false),
  joinedNewGroup: z.boolean().default(false),
  weekKey: z.string().min(1),
  division: leagueDivisionSchema,
  awardedPoints: z.number().int().nonnegative(),
  totalPoints: z.number().int().nonnegative(),
});

const submitClosedSchema = z.object({
  ok: z.literal(false),
  reason: z.literal('week_closed'),
});

export const supabaseLeagueAdapter: LeaguePort = {
  async submitEvent(input: LeagueSubmitInput): Promise<LeagueSubmitResult> {
    try {
      const { data, error } = await supabase.functions.invoke('league-submit', {
        body: {
          actionType: input.actionType,
          clientEventId: input.clientEventId,
          expectedWeekKey: input.expectedWeekKey,
          roomId: input.roomId,
        },
        region: FunctionRegion.EuWest1,
      });
      if (error) {
        const status = (error as { context?: Response }).context?.status ?? 0;
        return { ok: false, reason: status >= 400 && status < 500 ? 'rejected' : 'network_error' };
      }
      const closed = submitClosedSchema.safeParse(data);
      if (closed.success) return { ok: false, reason: 'week_closed' };
      const parsed = submitSuccessSchema.safeParse(data);
      if (!parsed.success) return { ok: false, reason: 'network_error' };
      return parsed.data;
    } catch {
      return { ok: false, reason: 'network_error' };
    }
  },

  async fetchDashboard(): Promise<LeagueDashboard | null> {
    const { data, error } = await supabase.rpc('league_get_dashboard');
    if (error || !data) return null;
    const parsed = leagueDashboardSchema.safeParse(data);
    return parsed.success ? parsed.data : null;
  },

  async acknowledgeResult(memberId: string): Promise<boolean> {
    const { data, error } = await supabase.rpc('league_ack_result', { p_member_id: memberId });
    return !error && Boolean(data);
  },
};
