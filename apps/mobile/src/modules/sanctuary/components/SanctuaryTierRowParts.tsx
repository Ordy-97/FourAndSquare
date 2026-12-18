import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import CheckIcon from '@mui/icons-material/Check';
import { useTranslation } from 'react-i18next';
import type { SanctuaryTier } from '../model/schema.js';

export function StepCircle({
  index,
  isBuilt,
  isCurrent,
}: {
  readonly index: number;
  readonly isBuilt: boolean;
  readonly isCurrent: boolean;
}): ReactNode {
  const bg = isBuilt ? 'success.light' : isCurrent ? 'primary.main' : 'action.disabledBackground';
  const color = isBuilt ? 'success.dark' : isCurrent ? 'primary.contrastText' : 'text.secondary';
  return (
    <Box
      sx={{
        width: 30,
        height: 30,
        flexShrink: 0,
        borderRadius: '50%',
        display: 'grid',
        placeItems: 'center',
        fontWeight: 800,
        fontSize: '13px',
        bgcolor: bg,
        color,
      }}
    >
      {isBuilt ? <CheckIcon sx={{ fontSize: 18 }} /> : index + 1}
    </Box>
  );
}

function TierProgressBar({
  stones,
  cost,
}: {
  readonly stones: number;
  readonly cost: number;
}): ReactNode {
  const { t } = useTranslation();
  const pct = Math.min(100, Math.round((stones / cost) * 100));
  return (
    <Box>
      <Typography
        variant="caption"
        sx={{ fontWeight: 800, color: 'primary.main', display: 'block', mb: 0.4 }}
      >
        {t('sanctuary.stonesProgress', { current: stones, cost })}
      </Typography>
      <LinearProgress
        variant="determinate"
        value={pct}
        sx={{
          height: 6,
          borderRadius: '999px',
          bgcolor: 'action.hover',
          '& .MuiLinearProgress-bar': { bgcolor: 'festive.mango.main', borderRadius: '999px' },
        }}
      />
    </Box>
  );
}

export function TierStatusCell(props: {
  readonly tier: SanctuaryTier;
  readonly stones: number;
  readonly isBuilt: boolean;
  readonly isCurrent: boolean;
}): ReactNode {
  const { t } = useTranslation();
  if (props.isBuilt) {
    return (
      <Typography variant="caption" sx={{ fontWeight: 800, color: 'success.main' }}>
        {t('sanctuary.builtBadge')}
      </Typography>
    );
  }
  if (!props.isCurrent) {
    return (
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
        {t('sanctuary.tierCost', { cost: props.tier.cost })}
      </Typography>
    );
  }
  return <TierProgressBar stones={props.stones} cost={props.tier.cost} />;
}
