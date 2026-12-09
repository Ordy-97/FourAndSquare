import { toDailyLevelConfig, type DailyPuzzleEntry } from '@fourandsquare/game-core';
import type { AdventureLevel } from '../../adventure/index.js';

export function buildDailyAdventureLevel(entry: DailyPuzzleEntry): AdventureLevel {
  return {
    id: entry.id,
    number: 1,
    chapterId: 'daily',
    nameKey: 'daily.screen.title',
    showAids: false,
    consumesLife: false,
    pacing: 'puzzle',
    adaptiveStart: 99,
    tutorial: [],
    config: toDailyLevelConfig(entry),
  };
}

export function formatDailyHeaderDate(utcDateKey: string, locale: 'fr' | 'en'): string {
  const [yStr, mStr, dStr] = utcDateKey.split('-');
  const dt = new Date(Date.UTC(Number(yStr), Number(mStr) - 1, Number(dStr)));
  const fmt = new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'fr-FR', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
  return fmt.format(dt);
}

export function formatUtcHmsCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}
