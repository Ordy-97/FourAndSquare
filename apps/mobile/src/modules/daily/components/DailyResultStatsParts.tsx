import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import AcUnitIcon from '@mui/icons-material/AcUnit';
import { StreakBadge } from '@fourandsquare/ui';
import { useTranslation } from 'react-i18next';
import { CornerstoneIcon } from '../../sanctuary/index.js';
import type { DailyOutcomeSummary } from '../services/dailyVictoryProcessor.js';

function ExtraDailyChips({ outcome }: { readonly outcome: DailyOutcomeSummary }): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      {outcome.stonesEarned > 0 && (
        <Chip
          icon={<CornerstoneIcon size={16} />}
          color="warning"
          variant="outlined"
          data-testid="daily-stones-earned"
          label={t('sanctuary.stonesBadge', { count: outcome.stonesEarned })}
          sx={{ fontWeight: 800, borderColor: 'festive.mango.main' }}
        />
      )}
      {outcome.freezeEarned && (
        <Chip
          icon={<AcUnitIcon />}
          color="info"
          variant="outlined"
          data-testid="daily-freeze-earned"
          label={t('daily.result.freezeEarned')}
          sx={{ fontWeight: 800 }}
        />
      )}
    </>
  );
}

export function VictoryRewardBadges({
  outcome,
}: {
  readonly outcome: DailyOutcomeSummary;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 1, mt: 0.5 }}>
      <StreakBadge
        count={outcome.streak}
        label={t('daily.result.streakUnit', { count: outcome.streak })}
      />
      {outcome.coinsEarned > 0 && (
        <Chip
          icon={<MonetizationOnIcon />}
          color="warning"
          variant="outlined"
          data-testid="daily-coins-earned"
          label={t('daily.result.rewardCoins', { coins: outcome.coinsEarned })}
          sx={{ fontWeight: 800 }}
        />
      )}
      <ExtraDailyChips outcome={outcome} />
    </Box>
  );
}

export function DailyChestAlert({ outcome }: { readonly outcome: DailyOutcomeSummary }): ReactNode {
  const { t } = useTranslation();
  if (!outcome.streakChest) return null;
  return (
    <Alert
      icon={<CardGiftcardIcon />}
      severity="success"
      data-testid="daily-streak-chest"
      sx={{ textAlign: 'left', borderRadius: '12px' }}
    >
      {t('daily.result.chestBanner', {
        days: outcome.streakChest.milestoneDays,
        coins: outcome.streakChest.coins,
        bonusCount: outcome.streakChest.bonusCount,
        bonus: t(`shop.items.${outcome.streakChest.bonusId}.title`),
      })}
    </Alert>
  );
}
