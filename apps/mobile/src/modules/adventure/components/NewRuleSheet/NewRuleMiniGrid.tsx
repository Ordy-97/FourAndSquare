import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { RuleVariantId } from '../../services/ruleVariants.js';
import styles from './NewRuleMiniGrid.module.scss';
import { NewRuleMoveLimitMiniGrid } from './NewRuleMoveLimitMiniGrid.js';
import { NewRuleNestedMiniGrid } from './NewRuleNestedMiniGrid.js';
import { NewRuleObstaclesMiniGrid } from './NewRuleObstaclesMiniGrid.js';

const CELLS = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;

interface DotPreset {
  readonly gold?: readonly number[];
  readonly coral?: readonly number[];
  readonly neutral?: readonly number[];
  readonly tilted?: boolean;
}

const PRESETS: Readonly<Partial<Record<RuleVariantId, DotPreset>>> = {
  golden_dot: { gold: [4] },
  neutral: { neutral: [4] },
  obstacles: { coral: [0] },
  ice: { neutral: [1, 3, 5, 7] },
  race_target: { coral: [8] },
  no_concede: { coral: [8] },
  shape_tilted: { tilted: true },
};

const COLOR_PRIORITY = ['gold', 'neutral', 'coral'] as const;

const DOT_CLASS_MAP: Record<(typeof COLOR_PRIORITY)[number], string | undefined> = {
  gold: styles.dotGold,
  neutral: styles.dotNeutral,
  coral: styles.dotCoral,
};

function resolveDotClass(idx: number, variant: RuleVariantId): string {
  const preset = PRESETS[variant];
  const matched = preset ? COLOR_PRIORITY.find((key) => preset[key]?.includes(idx)) : undefined;
  if (matched) return DOT_CLASS_MAP[matched] ?? '';
  const activeIndices = preset?.tilted ? [1, 3, 5, 7] : [0, 2, 6, 8];
  return activeIndices.includes(idx) ? (styles.dotPrimary ?? '') : '';
}

export function NewRuleMiniGrid({ variant }: { readonly variant: RuleVariantId }): ReactNode {
  if (variant === 'obstacles') return <NewRuleObstaclesMiniGrid />;
  if (variant === 'nested_big_squares') return <NewRuleNestedMiniGrid />;
  if (variant === 'move_limit') return <NewRuleMoveLimitMiniGrid />;
  const sqCls = [styles.squarePreview, PRESETS[variant]?.tilted ? styles.squarePreviewTilted : '']
    .filter(Boolean)
    .join(' ');
  return (
    <Box
      aria-hidden="true"
      data-testid="new-rule-minigrid"
      data-variant={variant}
      className={styles.miniBoard}
    >
      {CELLS.map((idx) => (
        <span key={idx} className={`${styles.miniDot} ${resolveDotClass(idx, variant)}`.trim()} />
      ))}
      <span className={sqCls} />
    </Box>
  );
}
