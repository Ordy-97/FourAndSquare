import type { PushScenario } from './types.ts';

export type ConcreteScenario = Exclude<PushScenario, 'auto'>;

export interface MessageTemplate {
  readonly key: string;
  readonly title: string;
  readonly body: string;
  readonly url: string;
}

export const FR_COMEBACK_AND_DAILY_CATALOG = {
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
} as const;
