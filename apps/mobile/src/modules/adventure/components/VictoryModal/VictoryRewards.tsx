import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import { useTranslation } from 'react-i18next';

export interface VictoryRewardsProps {
  readonly xp?: number;
  readonly coins?: number;
}

export function VictoryRewards({ xp, coins }: VictoryRewardsProps): ReactNode {
  const { t } = useTranslation();
  if (!xp && !coins) return null;

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 1,
        justifyContent: 'center',
        flexWrap: 'wrap',
        mb: 1.5,
      }}
    >
      {xp && xp > 0 ? (
        <Chip
          data-testid="result-xp-chip"
          icon={<WorkspacePremiumIcon />}
          label={t('adventure.result.xpGain', { xp })}
          color="primary"
          variant="filled"
          size="small"
        />
      ) : null}
      {coins && coins > 0 ? (
        <Chip
          data-testid="result-coins-pill"
          icon={<MonetizationOnIcon />}
          label={t('adventure.result.coinsGain', { coins })}
          color="warning"
          variant="filled"
          size="small"
        />
      ) : null}
    </Box>
  );
}
