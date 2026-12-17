import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import { sendOne } from './handlers.ts';
import { getLocalDateParts } from './schedule.ts';
import type { PushPayload, PushSubscriptionRow } from './types.ts';

interface LeagueMemberAlertRow {
  readonly group_id: string;
  readonly player_id: string;
  readonly division: string;
  readonly points: number;
  readonly last_points_at: string;
  readonly joined_at: string;
}

const PROMO_CUT: Readonly<Record<string, number>> = {
  point: 5,
  segment: 5,
  coin: 5,
  carre: 5,
  grille: 3,
  maitre: 0,
};

function isParisSunday18h(now: Date): { readonly match: boolean; readonly dateKey: string } {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Paris',
    weekday: 'short',
    hour: '2-digit',
    hour12: false,
  });
  const parts = fmt.formatToParts(now);
  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? '';
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '-1');
  const dateKey = getLocalDateParts(now, 'Europe/Paris', 60).dateKey;
  return { match: weekday === 'Sun' && hour === 18, dateKey };
}

function isNearPromotion(
  ranked: readonly LeagueMemberAlertRow[],
  idx: number,
  promoCut: number,
): boolean {
  const member = ranked[idx];
  if (!member || promoCut <= 0) return false;
  const rank = idx + 1;
  if (rank <= promoCut) return false;
  const boundaryPoints = ranked[promoCut - 1]?.points ?? 0;
  return boundaryPoints - member.points <= 30;
}

function classifyAlertReason(
  ranked: readonly LeagueMemberAlertRow[],
  idx: number,
): 'relegation' | 'near_promotion' | null {
  const m = ranked[idx];
  if (!m) return null;
  const promoCut = PROMO_CUT[m.division] ?? 0;
  if (ranked.length < 8) {
    return promoCut > 0 && m.points >= 70 && m.points < 100 ? 'near_promotion' : null;
  }
  if (m.division !== 'point' && idx + 1 > ranked.length - 3) return 'relegation';
  return isNearPromotion(ranked, idx, promoCut) ? 'near_promotion' : null;
}

const ALERT_COPY = {
  en: {
    relegation: {
      title: 'League zone alert',
      body: 'You are in the relegation zone before tonight’s reset.',
    },
    near_promotion: {
      title: 'Almost promoted!',
      body: 'You are within 30 points of promotion before tonight’s reset!',
    },
  },
  fr: {
    relegation: {
      title: 'Alerte zone rouge en Ligue',
      body: 'Tu es en zone de descente avant la clôture de ce soir.',
    },
    near_promotion: {
      title: 'Tout près de la montée !',
      body: 'Moins de 30 points pour monter avant la clôture de ce soir !',
    },
  },
} as const;

function buildLeagueAlertPayload(
  locale: string,
  reason: 'relegation' | 'near_promotion',
  dateKey: string,
): PushPayload {
  const copy = (locale === 'en' ? ALERT_COPY.en : ALERT_COPY.fr)[reason];
  return {
    title: copy.title,
    body: copy.body,
    url: '/#/league',
    tag: 'fas-league-sunday',
    messageKey: `league_sunday_${reason}_${dateKey}`,
    scenario: 'daily_general',
  };
}

function sortGroupMembers(members: LeagueMemberAlertRow[]): void {
  members.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const lp = Date.parse(a.last_points_at) - Date.parse(b.last_points_at);
    return lp !== 0 ? lp : Date.parse(a.joined_at) - Date.parse(b.joined_at);
  });
}

function collectAlertReasons(
  members: readonly LeagueMemberAlertRow[],
): Map<string, 'relegation' | 'near_promotion'> {
  const byGroup = new Map<string, LeagueMemberAlertRow[]>();
  for (const m of members) {
    const list = byGroup.get(m.group_id) ?? [];
    list.push(m);
    byGroup.set(m.group_id, list);
  }
  const reasons = new Map<string, 'relegation' | 'near_promotion'>();
  for (const groupMembers of byGroup.values()) {
    sortGroupMembers(groupMembers);
    groupMembers.forEach((m, idx) => {
      const reason = classifyAlertReason(groupMembers, idx);
      if (reason) reasons.set(m.player_id, reason);
    });
  }
  return reasons;
}

async function fetchOpenWeekAlertReasons(
  supabase: SupabaseClient,
): Promise<Map<string, 'relegation' | 'near_promotion'>> {
  const { data: openWeek } = await supabase
    .from('league_weeks')
    .select('id')
    .eq('status', 'open')
    .order('starts_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!openWeek?.id) return new Map();

  const { data: members } = await supabase
    .from('league_members')
    .select('group_id, player_id, division, points, last_points_at, joined_at')
    .eq('week_id', openWeek.id);
  if (!members || members.length === 0) return new Map();
  return collectAlertReasons(members as LeagueMemberAlertRow[]);
}

export async function dispatchSundayLeagueAlerts(
  supabase: SupabaseClient,
  rows: readonly PushSubscriptionRow[],
  now: Date,
): Promise<number> {
  const check = isParisSunday18h(now);
  if (!check.match) return 0;
  const reasonsByPlayer = await fetchOpenWeekAlertReasons(supabase);
  if (reasonsByPlayer.size === 0) return 0;

  let sent = 0;
  for (const sub of rows) {
    const reason = sub.is_enabled && sub.user_id ? reasonsByPlayer.get(sub.user_id) : undefined;
    if (!reason) continue;
    const payload = buildLeagueAlertPayload(sub.locale, reason, check.dateKey);
    if (sub.last_message_key === payload.messageKey) continue;
    const res = await sendOne(sub, payload, supabase);
    if (!res.ok) continue;
    sent += 1;
    await supabase
      .from('push_subscriptions')
      .update({ last_notified_at: now.toISOString(), last_message_key: payload.messageKey })
      .eq('id', sub.id);
  }
  return sent;
}
