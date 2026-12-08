import type { PushScenario } from './types.ts';

export type ConcreteScenario = Exclude<PushScenario, 'auto'>;

export interface MessageTemplate {
  readonly key: string;
  readonly title: string;
  readonly body: string;
  readonly url: string;
}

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
  comeback_3d: [
    {
      key: 'back3_1',
      title: 'La grille t’attend',
      body: 'Tes carrés s’ennuient sans toi.',
      url: '/#/',
    },
    {
      key: 'back3_2',
      title: 'Petite pause ?',
      body: 'Un duel court pour garder le rythme ?',
      url: '/#/',
    },
    {
      key: 'back3_3',
      title: 'Ça fait {{days}} jours !',
      body: 'Reviens tracer un ou deux carrés ce soir.',
      url: '/#/',
    },
  ],
  comeback_7d: [
    {
      key: 'back7_1',
      title: 'Prêt pour un retour ?',
      body: 'Une grille rapide pour te remettre dans le bain.',
      url: '/#/',
    },
    {
      key: 'back7_2',
      title: 'On reprend au niveau {{level}}',
      body: 'Tu avais laissé une belle progression ici.',
      url: '/#/',
    },
    {
      key: 'back7_3',
      title: 'Un coup de stratégie',
      body: 'Juste 2 minutes pour ne pas perdre la main !',
      url: '/#/',
    },
  ],
  daily_challenge: [
    {
      key: 'daily_chal_1',
      title: 'Le défi du jour est disponible',
      body: 'Un nouveau puzzle solo t’attend sur la grille !',
      url: '/#/daily',
    },
    {
      key: 'daily_chal_2',
      title: 'Nouveau défi du jour',
      body: 'Trouve la solution optimale avant minuit UTC.',
      url: '/#/daily',
    },
    {
      key: 'daily_chal_3',
      title: 'Ta grille quotidienne t’attend',
      body: 'Relève le puzzle du jour et garde ta série !',
      url: '/#/daily',
    },
  ],
  daily_general: [
    {
      key: 'daily_1',
      title: 'Pause stratégie',
      body: '2 minutes pour former quelques carrés ?',
      url: '/#/',
    },
    {
      key: 'daily_2',
      title: 'C’est l’heure du duel',
      body: 'Une petite grille pour décompresser ?',
      url: '/#/',
    },
    {
      key: 'daily_3',
      title: 'À toi de jouer',
      body: 'Place tes points et piège l’adversaire.',
      url: '/#/',
    },
  ],
};
