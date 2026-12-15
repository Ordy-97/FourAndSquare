import { describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../../app/theme/index.js';
import { ALL_RULE_VARIANT_IDS, type RuleVariantId } from '../../services/ruleVariants.js';
import { NewRuleMiniGrid } from './NewRuleMiniGrid.js';

const EXPECTED_SCENE_TESTIDS: Readonly<Record<RuleVariantId, string>> = {
  bonuses: 'minigrid-bonuses',
  ice: 'minigrid-ice',
  tide: 'minigrid-tide',
  neutral: 'minigrid-neutral',
  shape_tilted: 'minigrid-shape-tilted',
  shape_size3: 'minigrid-shape-size3',
  double_square: 'minigrid-double-square',
  survive: 'minigrid-survive',
  golden_dot: 'minigrid-golden-dot',
  sprint_timer: 'minigrid-sprint-timer',
  chrono_turn: 'minigrid-chrono-turn',
  race_target: 'minigrid-race-target',
  max_squares: 'minigrid-max-squares',
  no_concede: 'minigrid-no-concede',
  obstacles: 'minigrid-blocked-cross',
  nested_big_squares: 'new-rule-minigrid',
  move_limit: 'minigrid-move-counter',
  square_sizes: 'minigrid-square-sizes',
  rectangular_grid: 'minigrid-rectangular-grid',
};

describe('NewRuleMiniGrid', () => {
  it('renders a dedicated animated SVG scene for every one of the rule variants', () => {
    for (const variant of ALL_RULE_VARIANT_IDS) {
      const { getByTestId } = render(
        <ThemeProvider theme={theme}>
          <NewRuleMiniGrid variant={variant} />
        </ThemeProvider>,
      );
      const grid = getByTestId('new-rule-minigrid');
      expect(grid.getAttribute('data-variant')).toBe(variant);
      expect(grid.querySelector('svg')).not.toBeNull();
      expect(getByTestId(EXPECTED_SCENE_TESTIDS[variant])).toBeTruthy();
      cleanup();
    }
  });

  it('displays +2 indicator inside golden_dot mini grid', () => {
    const { getByTestId } = render(
      <ThemeProvider theme={theme}>
        <NewRuleMiniGrid variant="golden_dot" />
      </ThemeProvider>,
    );
    expect(getByTestId('minigrid-golden-dot').textContent).toContain('+2');
  });
});
