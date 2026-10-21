import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import BoltIcon from '@mui/icons-material/Bolt';
import { useTranslation } from 'react-i18next';

export function BonusSlot(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        p: 1.5,
        borderRadius: 2,
        bgcolor: 'action.hover',
        border: '1px dashed',
        borderColor: 'divider',
        my: 1.5,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <BoltIcon color="disabled" />
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {t('adventure.drawer.bonusTitle')}
        </Typography>
      </Box>
      <Chip size="small" label={t('adventure.drawer.bonusDisabled')} disabled />
    </Box>
  );
}
