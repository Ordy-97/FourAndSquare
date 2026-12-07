import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { MascotAvatar } from '../MascotAvatar.js';

const GUIDE_SX = {
  display: 'flex',
  alignItems: 'center',
  gap: 1,
  p: 1,
  mb: 1,
  borderRadius: 2,
  border: '1px solid',
  borderColor: 'primary.main',
} as const;

export function EquipGuideBanner(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box data-testid="level-modal-equip-guide" sx={GUIDE_SX}>
      <MascotAvatar expression="encouraging" size={32} />
      <Typography variant="caption" sx={{ fontWeight: 700, textAlign: 'left' }}>
        {t('adventure.bonuses.equipGuide')}
      </Typography>
    </Box>
  );
}
