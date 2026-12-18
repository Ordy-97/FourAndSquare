import type { PushPayload } from './types.ts';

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

export function buildLeagueAlertPayload(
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
