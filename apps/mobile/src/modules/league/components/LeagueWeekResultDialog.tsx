import { useEffect, type ReactNode } from 'react';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import { holdOverlaySlotIfFree, releaseOverlaySlot } from '../../../shared/lib/overlaySlot.js';
import type { LeaguePendingResult } from '../model/schema.js';
import { useLeagueStore } from '../store/leagueStore.js';
import { LeagueDivisionBadge } from './LeagueDivisionBadge.js';

function LeagueRewardChips({ pending }: { readonly pending: LeaguePendingResult }): ReactNode {
  const { t } = useTranslation();
  return (
    <Stack direction="row" spacing={1} flexWrap="wrap" justifyContent="center">
      {pending.rewardCoins > 0 && (
        <Chip
          color="warning"
          label={t('league.result.coinsReward', { coins: pending.rewardCoins })}
        />
      )}
      {pending.rewardCosmeticIds.length > 0 && (
        <Chip color="primary" label={t('league.result.cosmeticReward')} />
      )}
    </Stack>
  );
}

export function LeagueWeekResultDialog(): ReactNode {
  const { t } = useTranslation();
  const pending = useLeagueStore((s) => s.data.cachedDashboard?.pendingResult ?? null);
  const acknowledge = useLeagueStore((s) => s.acknowledgePendingResult);
  const open = isFeatureEnabled('league') && isFeatureEnabled('account') && Boolean(pending);

  useEffect(() => {
    if (open) return holdOverlaySlotIfFree('leagueResult');
    releaseOverlaySlot('leagueResult');
    return undefined;
  }, [open]);

  if (!open || !pending) return null;
  const divisionName = t(`league.divisions.${pending.nextDivision}`);
  return (
    <Dialog open onClose={() => void acknowledge()} data-testid="league-week-result-dialog">
      <DialogTitle>{t('league.result.title')}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} alignItems="center" textAlign="center" pt={0.5}>
          <LeagueDivisionBadge division={pending.nextDivision} />
          <Typography variant="h6" fontWeight={800}>
            {t(`league.result.${pending.outcome}`, { division: divisionName })}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('league.result.rankLabel', { rank: pending.finalRank })}
          </Typography>
          <LeagueRewardChips pending={pending} />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button
          variant="contained"
          fullWidth
          onClick={() => void acknowledge()}
          data-testid="league-result-continue"
        >
          {t('league.result.continueCta')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
