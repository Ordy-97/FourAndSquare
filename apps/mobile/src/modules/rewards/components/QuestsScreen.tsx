import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useEconomyStore } from '../../economy/index.js';
import type { QuestId } from '../config/index.js';
import { buildQuestsView, formatDurationShort, getMsUntilNextDay } from '../services/index.js';
import { getRewardsClock } from '../storage/index.js';
import { useRewardsStore } from '../store/index.js';
import { QuestCard, type RecommendedQuestLevel } from './QuestCard.js';
import { QuestsDailyChestCard } from './QuestsDailyChestCard.js';
import {
  prefersReducedMotion,
  RewardCoinFlightLayer,
  useCoinFlights,
} from './RewardCoinFlightLayer.js';

export interface QuestsScreenProps {
  readonly recommendedLevel?: RecommendedQuestLevel | null;
}

const TIMER_PILL_SX = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 0.5,
  px: 1.2,
  py: 0.5,
  borderRadius: '999px',
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
  fontSize: '0.75rem',
  fontWeight: 700,
} as const;

function animateCoinsGain(startCoins: number, added: number): void {
  if (prefersReducedMotion() || added <= 0) {
    useEconomyStore.getState().setDisplayOverrides(null);
    return;
  }
  const steps = 8;
  for (let i = 1; i <= steps; i += 1) {
    const value = i === steps ? startCoins + added : Math.round(startCoins + (added * i) / steps);
    window.setTimeout(() => {
      useEconomyStore.getState().setDisplayOverrides(i === steps ? null : { coins: value });
    }, i * 95);
  }
}

function useVisibleNowMs(): number {
  const [nowMs, setNowMs] = useState(() => getRewardsClock().now());
  useEffect(() => {
    const tick = () => setNowMs(getRewardsClock().now());
    const onVisibility = () => {
      if (document.visibilityState === 'visible') tick();
    };
    const timer = window.setInterval(onVisibility, 30_000);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);
  return nowMs;
}

function QuestsHeader({
  nextDrawText,
  onBack,
}: {
  readonly nextDrawText: string;
  readonly onBack: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <IconButton
        aria-label={t('rewards.backAria')}
        onClick={onBack}
        sx={{ minWidth: 44, minHeight: 44 }}
      >
        <ArrowBackIosNewIcon fontSize="small" />
      </IconButton>
      <Typography variant="h6" sx={{ fontWeight: 800, flex: 1 }}>
        {t('rewards.quests.title')}
      </Typography>
      <Box sx={TIMER_PILL_SX}>
        <AccessTimeIcon sx={{ fontSize: 15, color: 'text.secondary' }} />
        {nextDrawText}
      </Box>
    </Box>
  );
}

export function QuestsScreen({ recommendedLevel }: QuestsScreenProps): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const quests = useRewardsStore((s) => s.quests);
  const ensureQuestsToday = useRewardsStore((s) => s.ensureQuestsToday);
  const claimQuest = useRewardsStore((s) => s.claimQuest);
  const nowMs = useVisibleNowMs();
  const { flights, triggerFlights } = useCoinFlights();
  const [wiggleKey, setWiggleKey] = useState(0);

  useEffect(() => {
    void ensureQuestsToday();
  }, [ensureQuestsToday]);
  const view = buildQuestsView(quests);
  const handleClaim = (questId: QuestId, sourceEl: HTMLElement | null) => {
    const startCoins = useEconomyStore.getState().coins;
    void claimQuest(questId).then((res) => {
      if (!res.claimed) return;
      triggerFlights(sourceEl, 8);
      animateCoinsGain(startCoins, res.coinsAdded);
      setWiggleKey((k) => k + 1);
    });
  };
  return (
    <Container
      maxWidth="xs"
      sx={{ py: 2, pb: 12, display: 'flex', flexDirection: 'column', gap: 1.5 }}
    >
      <QuestsHeader
        nextDrawText={formatDurationShort(getMsUntilNextDay(nowMs))}
        onBack={() => void (window.history.length > 1 ? navigate(-1) : navigate('/'))}
      />
      <QuestsDailyChestCard
        claimedCount={view.claimedCount}
        total={Math.max(3, view.items.length)}
        dailyChestClaimed={view.dailyChestClaimed}
        wiggleKey={wiggleKey}
      />
      {view.items.map((quest) => (
        <QuestCard
          key={quest.id}
          quest={quest}
          recommendedLevel={recommendedLevel}
          onClaim={handleClaim}
          onPlayLevel={(id) => void navigate(`/adventure/play/${id}`)}
        />
      ))}
      <Typography variant="caption" sx={{ textAlign: 'center', color: 'text.secondary', mt: 1 }}>
        {t('rewards.quests.footerInfo')}
      </Typography>
      <RewardCoinFlightLayer flights={flights} />
    </Container>
  );
}
