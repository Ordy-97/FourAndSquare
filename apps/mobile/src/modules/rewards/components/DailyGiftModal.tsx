import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { MascotAvatar } from '../../../shared/ui/index.js';
import type { DailyGiftRewardSpec } from '../config/index.js';
import type { DailyGiftClaimResult } from '../model/index.js';
import { getDailyGiftView } from '../services/index.js';
import { getRewardsClock } from '../storage/index.js';
import { useRewardsStore } from '../store/index.js';
import { Day7ChestBanner, getClaimResultToast, GiftGridCell } from './DailyGiftModalCells.js';
import { RewardCoinFlightLayer, useCoinFlights } from './RewardCoinFlightLayer.js';

export interface DailyGiftModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly doubleVideoSlot?: ReactNode;
}

const PAPER_SX = {
  borderRadius: '24px',
  p: 2.5,
  pt: 4,
  overflow: 'visible',
  maxWidth: 360,
  width: '100%',
} as const;
const MASCOT_SX = {
  position: 'absolute',
  top: -32,
  left: '50%',
  transform: 'translateX(-50%)',
} as const;

function getClaimLabel(
  reward: DailyGiftRewardSpec,
  t: (k: string, opts?: Record<string, unknown>) => string,
): string {
  if (reward.type === 'coins') return t('rewards.dailyGift.claimCoins', { count: reward.amount });
  if (reward.type === 'bonus') {
    const name = t(`shop.items.${reward.bonusId}.title`, { defaultValue: reward.bonusId });
    return t('rewards.dailyGift.claimBonus', { name, count: reward.count });
  }
  return t('rewards.dailyGift.claimChest');
}

function DailyGiftFooter(p: {
  readonly result: DailyGiftClaimResult | null;
  readonly todayReward: DailyGiftRewardSpec;
  readonly doubleVideoSlot?: ReactNode;
  readonly onClaim: (el: HTMLElement | null) => void;
  readonly onClose: () => void;
}): ReactNode {
  const { t } = useTranslation();
  if (p.result) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography
          variant="subtitle1"
          sx={{ fontWeight: 800, textAlign: 'center', color: 'var(--fas-rewards-success-text)' }}
        >
          {getClaimResultToast(p.result, t)}
        </Typography>
        <Button
          fullWidth
          variant="contained"
          onClick={p.onClose}
          sx={{ minHeight: 48, borderRadius: '999px', fontWeight: 800 }}
        >
          {t('rewards.dailyGift.continueAction')}
        </Button>
      </Box>
    );
  }
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Button
        fullWidth
        variant="contained"
        data-testid="daily-gift-claim-btn"
        onClick={(e) => p.onClaim(e.currentTarget)}
        sx={{ minHeight: 48, borderRadius: '999px', fontWeight: 800 }}
      >
        {getClaimLabel(p.todayReward, t)}
      </Button>
      {p.doubleVideoSlot ?? null}
    </Box>
  );
}

export function DailyGiftModal({ open, onClose, doubleVideoSlot }: DailyGiftModalProps): ReactNode {
  const { t } = useTranslation();
  const dailyGift = useRewardsStore((s) => s.dailyGift);
  const claimDailyGift = useRewardsStore((s) => s.claimDailyGift);
  const { flights, triggerFlights } = useCoinFlights();
  const [result, setResult] = useState<DailyGiftClaimResult | null>(null);

  useEffect(() => {
    if (!open) setResult(null);
  }, [open]);
  if (!open) return null;
  const view = getDailyGiftView(dailyGift, getRewardsClock().now());
  const handleClaim = (el: HTMLElement | null) => {
    void claimDailyGift({ doubled: false }).then((res) => {
      if (!res.claimed) return;
      triggerFlights(el, 10);
      setResult(res);
    });
  };
  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        data-testid="daily-gift-modal"
        PaperProps={{ sx: PAPER_SX }}
      >
        <Box sx={MASCOT_SX}>
          <MascotAvatar expression="happy" size={64} />
        </Box>
        <Typography
          variant="h6"
          sx={{ fontWeight: 800, textAlign: 'center', color: 'primary.main', mt: 1 }}
        >
          {t('rewards.dailyGift.title')}
        </Typography>
        <Typography
          variant="caption"
          sx={{ display: 'block', textAlign: 'center', color: 'text.secondary', mb: 2 }}
        >
          {t('rewards.dailyGift.subtitle', { day: view.dayIndex })}
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, mb: 1.25 }}>
          {view.cells.slice(0, 6).map((cell) => (
            <GiftGridCell key={cell.dayIndex} cell={cell} />
          ))}
        </Box>
        <Day7ChestBanner />
        <DailyGiftFooter
          result={result}
          todayReward={view.todayReward}
          doubleVideoSlot={doubleVideoSlot}
          onClaim={handleClaim}
          onClose={onClose}
        />
      </Dialog>
      <RewardCoinFlightLayer flights={flights} />
    </>
  );
}
