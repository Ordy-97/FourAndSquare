import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import type { AiProfileKey } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { PlaygroundModeSelectors } from './PlaygroundModeSelectors.js';
import { PlaygroundSwitches, type PlaygroundSwitchesProps } from './PlaygroundSwitches.js';

export interface PlaygroundControlsProps extends PlaygroundSwitchesProps {
  readonly size: number;
  readonly vsAi: boolean;
  readonly aiLevel: AiProfileKey;
  readonly onSizeChange: (newSize: number) => void;
  readonly onToggleVsAi: (vsAi: boolean) => void;
  readonly onAiLevelChange: (level: AiProfileKey) => void;
  readonly onReset: () => void;
}

const SIZES = [4, 5, 6, 7, 8, 9] as const;

function SizeSelector({
  size,
  onSizeChange,
}: {
  readonly size: number;
  readonly onSizeChange: (s: number) => void;
}): ReactNode {
  return (
    <ToggleButtonGroup
      size="small"
      exclusive
      value={size}
      onChange={(_, next: number | null) => {
        if (next) onSizeChange(next);
      }}
      sx={{
        '& .MuiToggleButton-root': {
          px: 0.8,
          py: 0.25,
          fontSize: '0.75rem',
          minWidth: 30,
          fontWeight: 600,
        },
      }}
    >
      {SIZES.map((s) => (
        <ToggleButton key={s} value={s} aria-label={`${s}x${s}`}>
          {s}x{s}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

export function PlaygroundControls(props: PlaygroundControlsProps): ReactNode {
  const { size, vsAi, aiLevel, onSizeChange, onToggleVsAi, onAiLevelChange, onReset } = props;
  const { t } = useTranslation();

  return (
    <Box sx={{ mb: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
        <SizeSelector size={size} onSizeChange={onSizeChange} />
        <IconButton size="small" color="inherit" onClick={onReset} aria-label={t('board.reset')}>
          <RestartAltIcon fontSize="small" />
        </IconButton>
      </Box>
      <PlaygroundModeSelectors
        vsAi={vsAi}
        aiLevel={aiLevel}
        onToggleVsAi={onToggleVsAi}
        onAiLevelChange={onAiLevelChange}
      />
      <PlaygroundSwitches {...props} />
    </Box>
  );
}
