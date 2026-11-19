import type { RandomPort, SchedulerPort } from '../../../shared/lib/ports/index.js';
import {
  AI_BONUS_DELAY_MS,
  AI_THINKING_MAX_DELAY_MS,
  AI_THINKING_MIN_DELAY_MS,
} from '../config/index.js';

export function computeAiDelay(isBonusTurn: boolean, random: RandomPort): number {
  if (isBonusTurn) {
    return AI_BONUS_DELAY_MS;
  }
  const span = AI_THINKING_MAX_DELAY_MS - AI_THINKING_MIN_DELAY_MS;
  return AI_THINKING_MIN_DELAY_MS + Math.floor(random.next() * span);
}

export interface TimerRefs {
  readonly aiTimerRef: { current: number | null };
  readonly chronoTimerRef: { current: number | null };
  readonly thawTimerRef?: { current: number | null };
}

export function clearThawTimer(refs: TimerRefs, scheduler: SchedulerPort): void {
  if (refs.thawTimerRef?.current !== null && refs.thawTimerRef?.current !== undefined) {
    scheduler.clearTimeout(refs.thawTimerRef.current);
    refs.thawTimerRef.current = null;
  }
}

export function clearSessionTimers(refs: TimerRefs, scheduler: SchedulerPort): void {
  if (refs.aiTimerRef.current !== null) {
    scheduler.clearTimeout(refs.aiTimerRef.current);
    refs.aiTimerRef.current = null;
  }
  if (refs.chronoTimerRef.current !== null) {
    scheduler.clearTimeout(refs.chronoTimerRef.current);
    refs.chronoTimerRef.current = null;
  }
  if (refs.thawTimerRef?.current !== null && refs.thawTimerRef?.current !== undefined) {
    scheduler.clearTimeout(refs.thawTimerRef.current);
    refs.thawTimerRef.current = null;
  }
}
