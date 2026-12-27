import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { useTranslation } from 'react-i18next';
import { RewardedAdButton } from '../../../ads/index.js';
import { MAX_LIVES, useLives } from '../../../economy/index.js';

export interface DefeatLifeRefundSlotProps {
  readonly levelId?: string;
  readonly resultId?: string;
  readonly lifeLost?: boolean;
}

function RecoveredLifeChip(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
      <Chip
        icon={<FavoriteIcon />}
        label={t('ads.rewarded.lifeRecovered')}
        color="success"
        variant="filled"
        size="small"
        data-testid="defeat-life-refunded-chip"
        sx={{ fontWeight: 700 }}
      />
    </Box>
  );
}

export function DefeatLifeRefundSlot({
  levelId,
  resultId,
  lifeLost,
}: DefeatLifeRefundSlotProps): ReactNode {
  const { lives } = useLives();
  const [recovered, setRecovered] = useState(false);

  useEffect(() => {
    setRecovered(false);
  }, [resultId]);

  if (recovered) return <RecoveredLifeChip />;
  if (!lifeLost || !resultId || lives >= MAX_LIVES) return null;

  return (
    <RewardedAdButton
      kind="refundLife"
      placement="defeat_modal"
      levelId={levelId}
      resultId={resultId}
      fullWidth
      borderRadius="50px"
      sx={{ mb: 1.5 }}
      onRewarded={(outcome) => {
        if (outcome.livesAdded > 0) setRecovered(true);
      }}
    />
  );
}
