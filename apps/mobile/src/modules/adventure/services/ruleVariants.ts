import { createGame } from '@fourandsquare/game-core';
import { SHOP_UNLOCK_LEVEL } from '../../economy/index.js';
import type { AdventureLevel } from '../model/types.js';

export type RuleVariantId =
  | 'bonuses'
  | 'ice'
  | 'tide'
  | 'neutral'
  | 'shape_tilted'
  | 'shape_size3'
  | 'double_square'
  | 'survive'
  | 'golden_dot'
  | 'sprint_timer'
  | 'chrono_turn'
  | 'race_target'
  | 'max_squares'
  | 'no_concede'
  | 'obstacles'
  | 'nested_big_squares'
  | 'move_limit';

export const ALL_RULE_VARIANT_IDS: readonly RuleVariantId[] = [
  'bonuses',
  'ice',
  'tide',
  'neutral',
  'shape_tilted',
  'shape_size3',
  'double_square',
  'survive',
  'golden_dot',
  'sprint_timer',
  'chrono_turn',
  'race_target',
  'max_squares',
  'no_concede',
  'obstacles',
  'nested_big_squares',
  'move_limit',
];

const hasLen = (arr: readonly unknown[] | undefined): boolean => (arr?.length ?? 0) > 0;
const hasShape = (lvl: AdventureLevel, s: string): boolean =>
  lvl.config.objective?.type === 'shape'
    ? lvl.config.objective.shape === s
    : lvl.config.shape?.shape === s;
const hasModifier = (lvl: AdventureLevel, type: 'gold' | 'ice' | 'tide' | 'neutral'): boolean =>
  Array.isArray(lvl.config.modifiers) && lvl.config.modifiers.some((m) => m.type === type);
const hasGolden = (lvl: AdventureLevel): boolean =>
  Boolean(
    lvl.config.pointToHit || lvl.config.capture || lvl.config.objective?.type === 'capture',
  ) || hasModifier(lvl, 'gold');

function hasPreFormedBigSquare(lvl: AdventureLevel): boolean {
  if (!Array.isArray(lvl.config.preList) || lvl.config.preList.length < 4) return false;
  return createGame(lvl.config).completedSquares.some((sq) => sq.size >= 2);
}

const VARIANT_RULES: ReadonlyArray<readonly [RuleVariantId, (l: AdventureLevel) => boolean]> = [
  ['bonuses', (l) => l.number >= SHOP_UNLOCK_LEVEL && l.config.bonusPolicy?.allowed !== 'none'],
  ['ice', (l) => hasModifier(l, 'ice')],
  ['tide', (l) => hasModifier(l, 'tide')],
  [
    'neutral',
    (l) =>
      hasModifier(l, 'neutral') ||
      (Array.isArray(l.config.preList) && l.config.preList.some((p) => p.player === 'neutral')),
  ],
  ['shape_tilted', (l) => hasShape(l, 'tilted')],
  ['shape_size3', (l) => hasShape(l, 'size3')],
  [
    'double_square',
    (l) => l.config.objective?.type === 'doubleSquare' || Boolean(l.config.doubleSquare),
  ],
  ['survive', (l) => l.config.objective?.type === 'survive' || Boolean(l.config.survive)],
  ['golden_dot', hasGolden],
  ['sprint_timer', (l) => l.config.totalTime > 0],
  ['chrono_turn', (l) => l.config.mode === 'chronoTurn'],
  ['race_target', (l) => l.config.mode === 'fat' || l.config.victoryCondition === 'fat'],
  ['max_squares', (l) => l.config.victoryCondition === 'maxSquares'],
  ['no_concede', (l) => l.config.victoryCondition === 'noConcede'],
  ['obstacles', (l) => hasLen(l.config.inactiveDots)],
  ['nested_big_squares', hasPreFormedBigSquare],
  ['move_limit', (l) => (l.config.coups ?? 0) > 0],
];

export function detectLevelRuleVariants(level: AdventureLevel): readonly RuleVariantId[] {
  return VARIANT_RULES.filter(([, match]) => match(level)).map(([id]) => id);
}

export function getPrimaryRuleVariantsForLevel(level: AdventureLevel): readonly RuleVariantId[] {
  const detected = detectLevelRuleVariants(level);
  if (detected.includes('obstacles') && detected.includes('nested_big_squares')) {
    return ['obstacles', 'nested_big_squares'];
  }
  return detected[0] ? [detected[0]] : [];
}

export function getPrimaryRuleVariantForLevel(level: AdventureLevel): RuleVariantId | null {
  return detectLevelRuleVariants(level)[0] ?? null;
}

export function getUnseenRuleVariantsForLevel(params: {
  readonly level: AdventureLevel;
  readonly allLevels: readonly AdventureLevel[];
  readonly completedLevels: Readonly<Record<string, unknown>>;
  readonly seenRuleVariants: readonly string[];
}): readonly RuleVariantId[] {
  const playedVariants = new Set<RuleVariantId>();
  for (const lvl of params.allLevels) {
    if (params.completedLevels[String(lvl.number)]) {
      for (const v of detectLevelRuleVariants(lvl)) playedVariants.add(v);
    }
  }
  const unseen = detectLevelRuleVariants(params.level).filter(
    (v) => !params.seenRuleVariants.includes(v) && !playedVariants.has(v),
  );
  if (unseen.includes('obstacles') && unseen.includes('nested_big_squares')) {
    return ['obstacles', 'nested_big_squares'];
  }
  return unseen[0] ? [unseen[0]] : [];
}

export function getFirstUnseenRuleVariant(params: {
  readonly level: AdventureLevel;
  readonly allLevels: readonly AdventureLevel[];
  readonly completedLevels: Readonly<Record<string, unknown>>;
  readonly seenRuleVariants: readonly string[];
}): RuleVariantId | null {
  return getUnseenRuleVariantsForLevel(params)[0] ?? null;
}
