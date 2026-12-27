import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import CheckIcon from '@mui/icons-material/Check';
import CropSquareIcon from '@mui/icons-material/CropSquare';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import StarIcon from '@mui/icons-material/Star';
import TodayIcon from '@mui/icons-material/Today';
import SportsEsportsOutlinedIcon from '@mui/icons-material/SportsEsportsOutlined';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useTranslation } from 'react-i18next';
import type { QuestId } from '../config/index.js';
import type { QuestViewItem } from '../model/index.js';

export interface RecommendedQuestLevel {
  readonly levelId: string;
  readonly levelNumber: number;
  readonly stars: number;
}

const CLAIM_BTN_SX = {
  minHeight: 44,
  borderRadius: '999px',
  fontWeight: 800,
  background: 'var(--fas-rewards-green-btn)',
  color: 'var(--fas-rewards-white)',
  boxShadow: 'var(--fas-rewards-green-btn-shadow)',
  whiteSpace: 'nowrap',
} as const;

const COIN_PILL_SX = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 0.4,
  px: 1.1,
  py: 0.5,
  borderRadius: '999px',
  bgcolor: 'var(--fas-rewards-gold-soft)',
  color: 'var(--fas-rewards-gold-text)',
  fontWeight: 800,
  fontSize: '0.82rem',
} as const;

export function QuestIcon({
  id,
  claimed,
}: {
  readonly id: QuestId;
  readonly claimed: boolean;
}): ReactNode {
  if (claimed) return <CheckIcon sx={{ color: 'var(--fas-rewards-success-main)' }} />;
  const icons: Record<QuestId, ReactNode> = {
    winLevels: <EmojiEventsOutlinedIcon sx={{ color: 'primary.main' }} />,
    formSquares: <CropSquareIcon sx={{ color: 'primary.main' }} />,
    threeStars: <StarIcon sx={{ color: 'var(--fas-rewards-gold-border)' }} />,
    dailyChallenge: <TodayIcon sx={{ color: 'primary.main' }} />,
    playLoungeOrFriend: <SportsEsportsOutlinedIcon sx={{ color: 'primary.main' }} />,
    useBonus: <AutoAwesomeOutlinedIcon sx={{ color: 'secondary.main' }} />,
  };
  return icons[id];
}

export function QuestRewardAction({
  quest,
  onClaim,
}: {
  readonly quest: QuestViewItem;
  readonly onClaim: (questId: QuestId, sourceEl: HTMLElement | null) => void;
}): ReactNode {
  const { t } = useTranslation();
  if (quest.status === 'claimed') return null;
  if (quest.status === 'claimable') {
    return (
      <Button
        variant="contained"
        data-testid={`quest-claim-${quest.id}`}
        onClick={(e) => onClaim(quest.id, e.currentTarget)}
        startIcon={<MonetizationOnIcon sx={{ color: 'var(--fas-rewards-gold-border)' }} />}
        sx={CLAIM_BTN_SX}
      >
        {t('rewards.quests.claimButton', { coins: quest.coins })}
      </Button>
    );
  }
  return (
    <Box sx={COIN_PILL_SX}>
      <MonetizationOnIcon sx={{ fontSize: 16, color: 'var(--fas-rewards-gold-border)' }} />
      {quest.coins}
    </Box>
  );
}

const PROGRESS_BAR_SX = {
  flex: 1,
  height: 8,
  borderRadius: 4,
  bgcolor: 'var(--fas-rewards-ring-track)',
} as const;

export function QuestProgressFooter({
  quest,
  recommendedLevel,
  onPlayLevel,
}: {
  readonly quest: QuestViewItem;
  readonly recommendedLevel?: RecommendedQuestLevel | null;
  readonly onPlayLevel?: (levelId: string) => void;
}): ReactNode {
  const { t } = useTranslation();
  const isLevelQuest = quest.id === 'winLevels' || quest.id === 'threeStars';
  const showLink = quest.status === 'todo' && isLevelQuest && recommendedLevel && onPlayLevel;
  const pct = Math.min(100, (quest.progress / Math.max(1, quest.target)) * 100);
  const barColor =
    quest.status === 'claimable'
      ? 'var(--fas-rewards-success-main)'
      : 'var(--fas-rewards-primary-bg)';
  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1.25 }}>
        <LinearProgress
          variant="determinate"
          value={pct}
          sx={{
            ...PROGRESS_BAR_SX,
            '& .MuiLinearProgress-bar': { bgcolor: barColor, borderRadius: 4 },
          }}
        />
        <Typography variant="caption" sx={{ fontWeight: 800, minWidth: 32, textAlign: 'right' }}>
          {quest.progress}/{quest.target}
        </Typography>
      </Box>
      {showLink ? (
        <Button
          variant="text"
          size="small"
          endIcon={<ChevronRightIcon />}
          onClick={() => onPlayLevel(recommendedLevel.levelId)}
          sx={{ mt: 0.75, px: 0, minHeight: 44, fontWeight: 700, textTransform: 'none' }}
        >
          {t('rewards.quests.playRecommended', {
            count: recommendedLevel.stars,
            level: recommendedLevel.levelNumber,
            stars: recommendedLevel.stars,
          })}
        </Button>
      ) : null}
    </>
  );
}
