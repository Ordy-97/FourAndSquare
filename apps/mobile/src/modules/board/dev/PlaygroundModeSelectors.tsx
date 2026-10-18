import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import type { AiProfileKey } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';

export const AI_LEVEL_OPTIONS: readonly AiProfileKey[] = [
  'beginner',
  'beginner-easy',
  'easy-beginner',
  'easy',
  'easy-moyen',
  'moyen',
  'moyen-hard',
  'hard',
];

interface ModeSelectorsProps {
  readonly vsAi: boolean;
  readonly aiLevel: AiProfileKey;
  readonly onToggleVsAi: (vsAi: boolean) => void;
  readonly onAiLevelChange: (level: AiProfileKey) => void;
}

export function PlaygroundModeSelectors(props: ModeSelectorsProps): ReactNode {
  const { vsAi, aiLevel, onToggleVsAi, onAiLevelChange } = props;
  const { t } = useTranslation();

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 1 }}>
      <ToggleButtonGroup
        size="small"
        exclusive
        value={vsAi ? 'ai' : 'local'}
        onChange={(_, val: string | null) => {
          if (val) onToggleVsAi(val === 'ai');
        }}
      >
        <ToggleButton value="local" sx={{ px: 1, py: 0.25, fontSize: '0.75rem', fontWeight: 600 }}>
          {t('board.localMode')}
        </ToggleButton>
        <ToggleButton value="ai" sx={{ px: 1, py: 0.25, fontSize: '0.75rem', fontWeight: 600 }}>
          {t('board.vsAiMode')}
        </ToggleButton>
      </ToggleButtonGroup>

      {vsAi && (
        <Select
          size="small"
          value={aiLevel}
          onChange={(e) => onAiLevelChange(e.target.value as AiProfileKey)}
          sx={{ fontSize: '0.75rem', height: 28 }}
        >
          {AI_LEVEL_OPTIONS.map((lvl) => (
            <MenuItem key={lvl} value={lvl} sx={{ fontSize: '0.75rem' }}>
              {lvl}
            </MenuItem>
          ))}
        </Select>
      )}
    </Box>
  );
}
