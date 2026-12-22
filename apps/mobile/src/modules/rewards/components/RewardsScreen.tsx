import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useEconomyStore } from '../../economy/index.js';
import type { ChestItem } from '../model/index.js';
import { buildQuestsView, getDailyGiftView } from '../services/index.js';
import { getRewardsClock } from '../storage/index.js';
import { useRewardsStore } from '../store/index.js';
import { ChapterStarChestCard } from './ChapterStarChestCard.js';
import { ChestsSlotsGrid } from './ChestsSlotsGrid.js';
import { DailyGiftModal } from './DailyGiftModal.js';
import { DailyGiftStripCard } from './DailyGiftStripCard.js';
import { PendingChestSheet } from './PendingChestSheet.js';

export interface RewardsScreenChapterInfo {
  readonly chapterNumber: number;
  readonly chapterStars: number;
  readonly requiredStars: number;
  readonly claimed: boolean;
}

export interface RewardsScreenProps {
  readonly chapterInfo?: RewardsScreenChapterInfo;
  readonly pendingChestVideoSlot?: ReactNode;
  readonly dailyGiftDoubleVideoSlot?: ReactNode;
}

const SHORTCUT_SX = {
  width: '100%',
  minHeight: 56,
  p: 1.5,
  borderRadius: '16px',
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
  display: 'flex',
  alignItems: 'center',
  gap: 1.25,
  textAlign: 'left',
} as const;

const RING_SX = {
  width: 34,
  height: 34,
  borderRadius: '999px',
  border: '3px solid var(--fas-rewards-primary-bg)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '0.7rem',
  fontWeight: 800,
  flexShrink: 0,
} as const;

function useVisibleTickMs(): number {
  const [nowMs, setNowMs] = useState(() => getRewardsClock().now());
  useEffect(() => {
    const update = () => {
      if (document.visibilityState !== 'visible') return;
      setNowMs(getRewardsClock().now());
      void useRewardsStore.getState().refreshQueue();
    };
    const timer = window.setInterval(update, 1000);
    document.addEventListener('visibilitychange', update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  return nowMs;
}

function QuestsShortcutRow({ onClick }: { readonly onClick: () => void }): ReactNode {
  const { t } = useTranslation();
  const quests = useRewardsStore((s) => s.quests);
  const view = buildQuestsView(quests);
  const total = Math.max(3, view.items.length);
  return (
    <ButtonBase onClick={onClick} data-testid="rewards-quests-shortcut" sx={SHORTCUT_SX}>
      <Box sx={RING_SX}>
        {view.completedCount}/{total}
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
          {t('rewards.quests.rowTitle', { done: view.completedCount, total })}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {t('rewards.quests.rowSubtitle')}
        </Typography>
      </Box>
      <ChevronRightIcon sx={{ color: 'text.secondary' }} />
    </ButtonBase>
  );
}

export function RewardsScreen(props: RewardsScreenProps): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const nowMs = useVisibleTickMs();
  const chests = useRewardsStore((s) => s.chests);
  const dailyGift = useRewardsStore((s) => s.dailyGift);
  const speedUpWithCoins = useRewardsStore((s) => s.speedUpWithCoins);
  const walletCoins = useEconomyStore((s) => s.coins);
  const claimChest = useEconomyStore((s) => s.claimChest);
  const [selectedPending, setSelectedPending] = useState<ChestItem | null>(null);
  const [giftOpen, setGiftOpen] = useState(false);

  return (
    <Container
      maxWidth="xs"
      data-testid="rewards-screen"
      sx={{ py: 2, pb: 12, display: 'flex', flexDirection: 'column', gap: 2 }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <IconButton
          aria-label={t('rewards.backAria')}
          onClick={() => void (window.history.length > 1 ? navigate(-1) : navigate('/'))}
          sx={{ minWidth: 44, minHeight: 44 }}
        >
          <ArrowBackIosNewIcon fontSize="small" />
        </IconButton>
        <Typography variant="h6" sx={{ fontWeight: 800 }}>
          {t('rewards.title')}
        </Typography>
      </Box>
      <DailyGiftStripCard
        view={getDailyGiftView(dailyGift, nowMs)}
        onOpenClaim={() => setGiftOpen(true)}
      />
      <ChestsSlotsGrid
        slots={chests.slots}
        reserve={chests.reserve}
        nowMs={nowMs}
        onOpenReady={(id) => void navigate(`/rewards/open/${id}`)}
        onSelectPending={setSelectedPending}
      />
      {props.chapterInfo ? (
        <ChapterStarChestCard
          {...props.chapterInfo}
          onClaim={() =>
            void claimChest(
              props.chapterInfo?.chapterNumber ?? 1,
              props.chapterInfo?.chapterStars ?? 0,
            )
          }
        />
      ) : null}
      <QuestsShortcutRow onClick={() => void navigate('/quests')} />
      <PendingChestSheet
        chest={selectedPending}
        nowMs={nowMs}
        walletCoins={walletCoins}
        onClose={() => setSelectedPending(null)}
        onSpeedUpCoins={speedUpWithCoins}
        videoSlot={props.pendingChestVideoSlot}
      />
      <DailyGiftModal
        open={giftOpen}
        onClose={() => setGiftOpen(false)}
        doubleVideoSlot={props.dailyGiftDoubleVideoSlot}
      />
    </Container>
  );
}
