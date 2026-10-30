import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { SALON_GRID_SIZE_OPTIONS } from '../model/index.js';

export function SalonGridSizeField({
  value,
  onChange,
}: {
  readonly value: number;
  readonly onChange: (size: number) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box>
      <Typography variant="caption" sx={{ fontWeight: 700, mb: 0.75, display: 'block' }}>
        {t('lounge.gridSize')}
      </Typography>
      <ToggleButtonGroup
        exclusive
        size="small"
        fullWidth
        value={value}
        onChange={(_, val: number | null) => {
          if (val) onChange(val);
        }}
      >
        {SALON_GRID_SIZE_OPTIONS.map((size) => (
          <ToggleButton key={size} value={size} sx={{ py: 0.5 }}>
            {t('lounge.gridSizeLabel', { size })}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
}
