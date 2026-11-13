import type { TFunction } from 'i18next';
import type { AdventureLevel } from '../model/types.js';

export function describeStarCriterionShort(
  level: AdventureLevel,
  starIndex: 1 | 2 | 3,
  t: TFunction,
): string {
  if (starIndex === 1) {
    return t('adventure.criteriaShort.star1', 'Victoire');
  }
  const { stars } = level.config;
  if (!stars) {
    return starIndex === 2
      ? t('adventure.criteriaShort.star2Default', 'Avancé')
      : t('adventure.criteriaShort.star3Default', 'Parfait');
  }
  const val = starIndex === 2 ? stars.two : stars.three;
  if (stars.metric === 'seconds') {
    return `≤ ${val} s`;
  }
  if (stars.metric === 'margin') {
    return `≥ +${val}`;
  }
  const unit = t('adventure.criteriaShort.movesUnit', 'coups');
  return `≤ ${val} ${unit}`;
}
