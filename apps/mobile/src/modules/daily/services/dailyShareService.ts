import { analyticsService } from '../../../services/analyticsService.js';
import { APP_BASE_URL } from '../../../shared/config/index.js';
import {
  triggerFriendInvite,
  type InviteShareEnv,
  type InviteShareResult,
} from '../../../shared/invite/index.js';

export interface DailyShareInput {
  readonly dateKey: string;
  readonly stars: 1 | 2 | 3;
  readonly moves: number;
  readonly attempts: number;
  readonly hintUsed?: boolean;
  readonly locale: 'fr' | 'en';
}

export function buildDailyShareUrl(): string {
  return `${APP_BASE_URL}/?src=daily`;
}

export function formatDailyShortDate(dateKey: string, locale: 'fr' | 'en'): string {
  const [, month = '01', day = '01'] = dateKey.split('-');
  return locale === 'en' ? `${month}/${day}` : `${day}/${month}`;
}

export function buildDailyShareText(input: DailyShareInput): string {
  const dateLabel = formatDailyShortDate(input.dateKey, input.locale);
  if (input.locale === 'en') {
    const starLabel = input.stars === 1 ? '1 star' : `${input.stars} stars`;
    const moveLabel = input.moves === 1 ? '1 move' : `${input.moves} moves`;
    const tryLabel = input.attempts === 1 ? '1 try' : `${input.attempts} tries`;
    const hintSuffix = input.hintUsed ? ' · hint used' : '';
    return `FourAndSquare · Daily ${dateLabel} · ${starLabel} in ${moveLabel} (${tryLabel})${hintSuffix}`;
  }
  const starLabel = input.stars === 1 ? '1 étoile' : `${input.stars} étoiles`;
  const moveLabel = input.moves === 1 ? '1 coup' : `${input.moves} coups`;
  const tryLabel = input.attempts === 1 ? '1 essai' : `${input.attempts} essais`;
  const hintSuffix = input.hintUsed ? ' · coup de pouce' : '';
  return `FourAndSquare · Défi du ${dateLabel} · ${starLabel} en ${moveLabel} (${tryLabel})${hintSuffix}`;
}

export async function shareDailyChallengeResult(
  input: DailyShareInput,
  env?: InviteShareEnv,
): Promise<InviteShareResult> {
  const url = buildDailyShareUrl();
  const text = buildDailyShareText(input);
  const res = await triggerFriendInvite({ title: 'FourAndSquare', text, url }, env);
  if (res.shared) {
    analyticsService.track({
      eventName: 'daily_shared',
      properties: {
        date: input.dateKey,
        stars: input.stars,
        moves: input.moves,
        attempts: input.attempts,
        hint_used: Boolean(input.hintUsed),
        channel: res.channel,
      },
    });
  }
  return res;
}
