import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import type { QuestId } from '../config/index.js';
import type { QuestViewItem } from '../model/index.js';
import {
  QuestIcon,
  QuestProgressFooter,
  QuestRewardAction,
  type RecommendedQuestLevel,
} from './QuestCardParts.js';

export type { RecommendedQuestLevel };

export interface QuestCardProps {
  readonly quest: QuestViewItem;
  readonly recommendedLevel?: RecommendedQuestLevel | null;
  readonly onClaim: (questId: QuestId, sourceEl: HTMLElement | null) => void;
  readonly onPlayLevel?: (levelId: string) => void;
}

const ICON_BOX_SX = {
  width: 44,
  height: 44,
  borderRadius: '12px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
} as const;

function resolveIconBg(quest: QuestViewItem): string {
  if (quest.status === 'claimed') return 'var(--fas-rewards-success-bg)';
  return quest.id === 'threeStars' ? 'var(--fas-rewards-gold-soft)' : 'var(--fas-rewards-xp-soft)';
}

export function QuestCard({
  quest,
  recommendedLevel,
  onClaim,
  onPlayLevel,
}: QuestCardProps): ReactNode {
  const { t } = useTranslation();
  const isClaimed = quest.status === 'claimed';
  const isClaimable = quest.status === 'claimable';
  const cardSx = {
    p: 1.75,
    borderRadius: '16px',
    bgcolor: 'background.paper',
    border: isClaimable ? '2px solid var(--fas-rewards-success-main)' : '1px solid',
    borderColor: isClaimable ? 'var(--fas-rewards-success-main)' : 'divider',
    boxShadow: 'var(--fas-rewards-card-shadow)',
  };
  const subtitle = isClaimed
    ? t('rewards.quests.claimedLine', { coins: quest.coins })
    : t(`rewards.quests.items.${quest.id}.hint`);

  return (
    <Box data-testid={`quest-card-${quest.id}`} data-quest-status={quest.status} sx={cardSx}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <Box sx={{ ...ICON_BOX_SX, bgcolor: resolveIconBg(quest) }}>
          <QuestIcon id={quest.id} claimed={isClaimed} />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="subtitle2"
            sx={{
              fontWeight: 800,
              textDecoration: isClaimed ? 'line-through' : 'none',
              color: isClaimed ? 'text.secondary' : 'text.primary',
            }}
          >
            {t(`rewards.quests.items.${quest.id}.title`, { n: quest.target })}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              fontWeight: isClaimed ? 700 : 400,
              color: isClaimed ? 'var(--fas-rewards-success-text)' : 'text.secondary',
            }}
          >
            {subtitle}
          </Typography>
        </Box>
        <QuestRewardAction quest={quest} onClaim={onClaim} />
      </Box>
      {!isClaimed ? (
        <QuestProgressFooter
          quest={quest}
          recommendedLevel={recommendedLevel}
          onPlayLevel={onPlayLevel}
        />
      ) : null}
    </Box>
  );
}
