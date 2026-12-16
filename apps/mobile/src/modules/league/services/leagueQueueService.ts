import { LEAGUE_MAX_QUEUE_LENGTH } from '../config/leagueConfig.js';
import type { LeagueQueueItem } from '../model/schema.js';
import type { LeaguePort, LeagueSubmitResult } from './leaguePort.js';

export function enqueueLeagueItem(
  queue: readonly LeagueQueueItem[],
  item: LeagueQueueItem,
): readonly LeagueQueueItem[] {
  if (queue.some((q) => q.clientEventId === item.clientEventId)) return queue;
  const next = [...queue, item];
  if (next.length <= LEAGUE_MAX_QUEUE_LENGTH) return next;
  return next.slice(next.length - LEAGUE_MAX_QUEUE_LENGTH);
}

export function dropClosedWeekItems(
  queue: readonly LeagueQueueItem[],
  currentWeekKey: string,
): readonly LeagueQueueItem[] {
  return queue.filter((item) => item.weekKey === currentWeekKey);
}

export interface FlushQueueOutcome {
  readonly remainingQueue: readonly LeagueQueueItem[];
  readonly joinedWeekKey: string | null;
  readonly hadSuccess: boolean;
}

export async function flushLeagueQueue(
  queue: readonly LeagueQueueItem[],
  port: LeaguePort,
  currentWeekKey: string,
): Promise<FlushQueueOutcome> {
  const active = dropClosedWeekItems(queue, currentWeekKey);
  const remaining: LeagueQueueItem[] = [];
  let joinedWeekKey: string | null = null;
  let hadSuccess = false;

  for (let i = 0; i < active.length; i += 1) {
    const item = active[i];
    if (!item) continue;
    const res: LeagueSubmitResult = await port.submitEvent({
      actionType: item.actionType,
      clientEventId: item.clientEventId,
      expectedWeekKey: item.weekKey,
      roomId: item.roomId,
    });
    if (res.ok) {
      hadSuccess = true;
      if (res.joinedNewGroup) joinedWeekKey = res.weekKey;
    } else if (res.reason === 'network_error') {
      remaining.push(...active.slice(i));
      break;
    }
  }

  return { remainingQueue: remaining, joinedWeekKey, hadSuccess };
}
