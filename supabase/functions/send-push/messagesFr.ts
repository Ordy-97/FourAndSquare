import {
  FR_COMEBACK_AND_DAILY_CATALOG,
  type ConcreteScenario,
  type MessageTemplate,
} from './messagesComebackFr.ts';

export type { ConcreteScenario, MessageTemplate };

export const FR_CATALOG: Readonly<Record<ConcreteScenario, readonly MessageTemplate[]>> = {
  streak_at_risk: [
    {
      key: 'streak_1',
      title: 'Série de {{streak}} en jeu',
      body: 'Une partie rapide pour garder ton élan ?',
      url: '/#/',
    },
    {
      key: 'streak_2',
      title: '{{streak}} victoires d’affilée',
      body: 'Ne laisse pas refroidir ta série ce soir.',
      url: '/#/',
    },
    {
      key: 'streak_3',
      title: 'Série en danger',
      body: '2 minutes pour enchaîner une {{streakNext}}e victoire.',
      url: '/#/',
    },
  ],
  lives_full: [
    {
      key: 'lives_1',
      title: 'Vies rechargées !',
      body: 'Tes {{lives}} vies sont prêtes pour la grille.',
      url: '/#/',
    },
    {
      key: 'lives_2',
      title: 'Énergie au max',
      body: 'Tout est rechargé pour tenter le niveau {{level}}.',
      url: '/#/',
    },
    {
      key: 'lives_3',
      title: 'C’est reparti !',
      body: 'Tes vies t’attendent pour prendre ta revanche.',
      url: '/#/',
    },
  ],
  arena_unlocked: [
    {
      key: 'arena_1',
      title: 'Un duel rapide ?',
      body: 'L’Arène est ouverte : défie un ami en 2 min.',
      url: '/#/arena',
    },
    {
      key: 'arena_2',
      title: 'Défi en Arène',
      body: 'Qui trace les plus beaux carrés ce soir ?',
      url: '/#/arena',
    },
    {
      key: 'arena_3',
      title: 'Salon prêt !',
      body: 'Partage un code Arène et mise tes pièces.',
      url: '/#/arena',
    },
  ],
  level_progress: [
    {
      key: 'level_1',
      title: 'Niveau {{level}}',
      body: 'Prêt à boucler le niveau {{level}} aujourd’hui ?',
      url: '/#/',
    },
    {
      key: 'level_2',
      title: 'Cap sur le niveau {{level}}',
      body: 'Quelques points bien placés et c’est gagné.',
      url: '/#/',
    },
    {
      key: 'level_3',
      title: 'Grille du jour',
      body: 'Le niveau {{level}} attend ton coup d’éclat.',
      url: '/#/',
    },
  ],
  ...FR_COMEBACK_AND_DAILY_CATALOG,
};
