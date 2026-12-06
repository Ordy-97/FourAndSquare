import type { ReactNode } from 'react';
import type { RuleVariantId } from '../../services/ruleVariants.js';
import { NewRuleDuelMiniGrid } from './NewRuleDuelMiniGrid.js';
import { NewRuleElementMiniGrid } from './NewRuleElementMiniGrid.js';
import { NewRuleMoveLimitMiniGrid } from './NewRuleMoveLimitMiniGrid.js';
import { NewRuleNestedMiniGrid } from './NewRuleNestedMiniGrid.js';
import { NewRuleObstaclesMiniGrid } from './NewRuleObstaclesMiniGrid.js';
import { NewRuleShapeMiniGrid } from './NewRuleShapeMiniGrid.js';
import { NewRuleTimerMiniGrid } from './NewRuleTimerMiniGrid.js';

const VARIANT_RENDERERS: Readonly<Record<RuleVariantId, () => ReactNode>> = {
  obstacles: () => <NewRuleObstaclesMiniGrid />,
  nested_big_squares: () => <NewRuleNestedMiniGrid />,
  move_limit: () => <NewRuleMoveLimitMiniGrid />,
  sprint_timer: () => <NewRuleTimerMiniGrid variant="sprint_timer" />,
  chrono_turn: () => <NewRuleTimerMiniGrid variant="chrono_turn" />,
  race_target: () => <NewRuleDuelMiniGrid variant="race_target" />,
  max_squares: () => <NewRuleDuelMiniGrid variant="max_squares" />,
  no_concede: () => <NewRuleDuelMiniGrid variant="no_concede" />,
  golden_dot: () => <NewRuleElementMiniGrid variant="golden_dot" />,
  ice: () => <NewRuleElementMiniGrid variant="ice" />,
  tide: () => <NewRuleElementMiniGrid variant="tide" />,
  neutral: () => <NewRuleElementMiniGrid variant="neutral" />,
  shape_tilted: () => <NewRuleShapeMiniGrid variant="shape_tilted" />,
  shape_size3: () => <NewRuleShapeMiniGrid variant="shape_size3" />,
  double_square: () => <NewRuleShapeMiniGrid variant="double_square" />,
  survive: () => <NewRuleShapeMiniGrid variant="survive" />,
  bonuses: () => <NewRuleShapeMiniGrid variant="bonuses" />,
};

export function NewRuleMiniGrid({ variant }: { readonly variant: RuleVariantId }): ReactNode {
  return VARIANT_RENDERERS[variant]();
}
