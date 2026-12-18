import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { SANCTUARY_TIER_COUNT } from '../config/sanctuaryConfig.js';
import { CornerstoneIcon } from './CornerstoneIcon.js';

export function SurplusNotice({
  builtTiers,
  stones,
}: {
  readonly builtTiers: number;
  readonly stones: number;
}): ReactNode {
  const { t } = useTranslation();
  if (builtTiers < SANCTUARY_TIER_COUNT || stones <= 0) return null;
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
      <Chip
        icon={<CornerstoneIcon size={16} />}
        label={t('sanctuary.surplusNotice', { count: stones })}
        color="warning"
        variant="outlined"
        size="small"
        data-testid="sanctuary-surplus-notice"
        sx={{ fontWeight: 700, borderColor: 'festive.mango.main' }}
      />
    </Box>
  );
}

export function ReserveNotice({ reserve }: { readonly reserve: number }): ReactNode {
  const { t } = useTranslation();
  if (reserve <= 0) return null;
  return (
    <Typography
      variant="caption"
      sx={{
        display: 'block',
        textAlign: 'center',
        fontWeight: 800,
        color: 'primary.main',
        mb: 1.5,
      }}
    >
      {t('sanctuary.reserveLabel', { count: reserve })}
    </Typography>
  );
}
