import type { ConcretePushScenario } from './notificationMessages.js';

export interface NotificationTemplate {
  readonly key: string;
  readonly title: string;
  readonly body: string;
  readonly url: string;
}

type TupleEntry = readonly [string, string, string, string];

function list(entries: readonly TupleEntry[]): readonly NotificationTemplate[] {
  return entries.map(([key, title, body, url]) => ({ key, title, body, url }));
}

export const FR_PUSH_CATALOG: Readonly<
  Record<ConcretePushScenario, readonly NotificationTemplate[]>
> = {
  streak_at_risk: list([
    ['streak_1', 'Série de {{streak}} en jeu', 'Une partie rapide pour garder ton élan ?', '/#/'],
    [
      'streak_2',
      '{{streak}} victoires d’affilée',
      'Ne laisse pas refroidir ta série ce soir.',
      '/#/',
    ],
    [
      'streak_3',
      'Série en danger',
      '2 minutes pour enchaîner une {{streakNext}}e victoire.',
      '/#/',
    ],
  ]),
  lives_full: list([
    ['lives_1', 'Vies rechargées !', 'Tes {{lives}} vies sont prêtes pour la grille.', '/#/'],
    ['lives_2', 'Énergie au max', 'Tout est rechargé pour tenter le niveau {{level}}.', '/#/'],
    ['lives_3', 'C’est reparti !', 'Tes vies t’attendent pour prendre ta revanche.', '/#/'],
  ]),
  arena_unlocked: list([
    ['arena_1', 'Un duel rapide ?', 'L’Arène est ouverte : défie un ami en 2 min.', '/#/arena'],
    ['arena_2', 'Défi en Arène', 'Qui trace les plus beaux carrés ce soir ?', '/#/arena'],
    ['arena_3', 'Salon prêt !', 'Partage un code Arène et mise tes pièces.', '/#/arena'],
  ]),
  level_progress: list([
    ['level_1', 'Niveau {{level}}', 'Prêt à boucler le niveau {{level}} aujourd’hui ?', '/#/'],
    [
      'level_2',
      'Cap sur le niveau {{level}}',
      'Quelques points bien placés et c’est gagné.',
      '/#/',
    ],
    ['level_3', 'Grille du jour', 'Le niveau {{level}} attend ton coup d’éclat.', '/#/'],
  ]),
  comeback_3d: list([
    ['back3_1', 'La grille t’attend', 'Tes carrés s’ennuient sans toi.', '/#/'],
    ['back3_2', 'Petite pause ?', 'Un duel court pour garder le rythme ?', '/#/'],
    ['back3_3', 'Ça fait {{days}} jours !', 'Reviens tracer un ou deux carrés ce soir.', '/#/'],
  ]),
  comeback_7d: list([
    ['back7_1', 'Prêt pour un retour ?', 'Une grille rapide pour te remettre dans le bain.', '/#/'],
    [
      'back7_2',
      'On reprend au niveau {{level}}',
      'Tu avais laissé une belle progression ici.',
      '/#/',
    ],
    ['back7_3', 'Un coup de stratégie', 'Juste 2 minutes pour ne pas perdre la main !', '/#/'],
  ]),
  daily_challenge: list([
    [
      'daily_chal_1',
      'Le défi du jour est disponible',
      'Un nouveau puzzle solo t’attend sur la grille !',
      '/#/daily',
    ],
    [
      'daily_chal_2',
      'Nouveau défi du jour',
      'Trouve la solution optimale avant minuit UTC.',
      '/#/daily',
    ],
    [
      'daily_chal_3',
      'Ta grille quotidienne t’attend',
      'Relève le puzzle du jour et garde ta série !',
      '/#/daily',
    ],
  ]),
  daily_general: list([
    ['daily_1', 'Pause stratégie', '2 minutes pour former quelques carrés ?', '/#/'],
    ['daily_2', 'C’est l’heure du duel', 'Une petite grille pour décompresser ?', '/#/'],
    ['daily_3', 'À toi de jouer', 'Place tes points et piège l’adversaire.', '/#/'],
  ]),
};
