import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import type { BonusId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { CornerstoneIcon } from '../../../sanctuary/index.js';
import { getBonusIcon, getBonusNameKey } from '../../services/bonusUi.js';

export interface VictoryRewardsProps {
  readonly xp?: number;
  readonly coins?: number;
  readonly stonesGained?: number;
  readonly bonusesOffered?: readonly { readonly id: BonusId; readonly count: number }[];
}

function StonesChip({ stonesGained }: { readonly stonesGained?: number }): ReactNode {
  const { t } = useTranslation();
  if (!stonesGained || stonesGained <= 0) return null;
  return (
    <Chip
      data-testid="result-stones-pill"
      icon={<CornerstoneIcon size={16} />}
      label={t('sanctuary.stonesBadge', { count: stonesGained })}
      variant="outlined"
      size="small"
      sx={{
        borderColor: 'festive.mango.main',
        bgcolor: 'festive.mango.light',
        color: 'text.primary',
        fontWeight: 700,
      }}
    />
  );
}

function OfferedBonusChips({
  bonuses,
}: {
  readonly bonuses?: readonly { readonly id: BonusId; readonly count: number }[];
}): ReactNode {
  const { t } = useTranslation();
  if (!bonuses || bonuses.length === 0) return null;

  return (
    <>
      {bonuses.map((b) => (
        <Chip
          key={b.id}
          data-testid={`result-bonus-${b.id}-chip`}
          icon={<Box sx={{ display: 'flex', ml: 0.5 }}>{getBonusIcon(b.id, 'small')}</Box>}
          label={`+${b.count} ${t(getBonusNameKey(b.id))}`}
          color="secondary"
          variant="filled"
          size="small"
        />
      ))}
    </>
  );
}

export function VictoryRewards({
  xp,
  coins,
  stonesGained,
  bonusesOffered,
}: VictoryRewardsProps): ReactNode {
  const { t } = useTranslation();
  const hasBonuses = Boolean(bonusesOffered && bonusesOffered.length > 0);
  if (!xp && !coins && !stonesGained && !hasBonuses) return null;

  return (
    <Box sx={{ display: 'flex', gap: 0.75, justifyContent: 'center', flexWrap: 'wrap', mb: 1 }}>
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
      <StonesChip stonesGained={stonesGained} />
      <OfferedBonusChips bonuses={bonusesOffered} />
    </Box>
  );
}
