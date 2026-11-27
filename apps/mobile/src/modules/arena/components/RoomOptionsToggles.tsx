import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import {
  ARENA_GRID_SIZE_OPTIONS,
  ARENA_TARGET_SCORE_OPTIONS,
  ARENA_TURN_TIMER_OPTIONS,
} from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';

export interface RoomOptionsTogglesProps {
  readonly gridSize: 5 | 6 | 8;
  readonly turnSeconds: 10 | 15 | 20;
  readonly targetScore: 0 | 3 | 5 | 10;
  readonly onGridChange: (v: 5 | 6 | 8) => void;
  readonly onTimerChange: (v: 10 | 15 | 20) => void;
  readonly onTargetChange: (v: 0 | 3 | 5 | 10) => void;
}

export function RoomOptionsToggles(props: RoomOptionsTogglesProps): ReactNode {
  const { t } = useTranslation();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Box>
        <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
          {t('arena.gridSizeLabel')}
        </Typography>
        <ToggleButtonGroup
          exclusive
          fullWidth
          size="small"
          value={props.gridSize}
          onChange={(_, v: 5 | 6 | 8 | null) => v && props.onGridChange(v)}
        >
          {ARENA_GRID_SIZE_OPTIONS.map((sz) => (
            <ToggleButton
              key={sz}
              value={sz}
              data-testid={`arena-grid-${sz}`}
              sx={{ minHeight: 44 }}
            >
              {sz}×{sz}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>
      <Box>
        <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
          {t('arena.turnTimerLabel')}
        </Typography>
        <ToggleButtonGroup
          exclusive
          fullWidth
          size="small"
          value={props.turnSeconds}
          onChange={(_, v: 10 | 15 | 20 | null) => v && props.onTimerChange(v)}
        >
          {ARENA_TURN_TIMER_OPTIONS.map((sec) => (
            <ToggleButton
              key={sec}
              value={sec}
              data-testid={`arena-timer-${sec}`}
              sx={{ minHeight: 44 }}
            >
              {sec} s
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>
      <Box>
        <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
          {t('arena.targetScoreLabel')}
        </Typography>
        <ToggleButtonGroup
          exclusive
          fullWidth
          size="small"
          value={props.targetScore}
          onChange={(_, v: 0 | 3 | 5 | 10 | null) => v !== null && props.onTargetChange(v)}
        >
          {ARENA_TARGET_SCORE_OPTIONS.map((pt) => (
            <ToggleButton
              key={pt}
              value={pt}
              data-testid={`arena-target-${pt}`}
              sx={{ minHeight: 44 }}
            >
              {pt === 0 ? t('arena.targetOpenGrid') : t('arena.targetPoints', { count: pt })}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>
    </Box>
  );
}
