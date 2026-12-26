import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { RewardedAdButton } from '../../ads/index.js';
import { ChestArt } from './ChestArt.js';

export interface ChapterStarChestCardProps {
  readonly chapterNumber: number;
  readonly chapterStars: number;
  readonly requiredStars: number;
  readonly claimed: boolean;
  readonly onClaim?: () => void;
}

const CARD_SX = {
  p: 2,
  borderRadius: '18px',
  bgcolor: 'var(--fas-rewards-xp-soft)',
  display: 'flex',
  alignItems: 'center',
  gap: 1.75,
} as const;

const BAR_SX = {
  my: 0.75,
  height: 8,
  borderRadius: 4,
  bgcolor: 'var(--fas-rewards-ring-track)',
  '& .MuiLinearProgress-bar': { bgcolor: 'var(--fas-rewards-gold-border)', borderRadius: 4 },
} as const;

function StarChestActions({
  canClaim,
  claimed,
  chapterNumber,
  onClaim,
}: {
  readonly canClaim: boolean;
  readonly claimed: boolean;
  readonly chapterNumber: number;
  readonly onClaim?: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      {canClaim && (
        <Button
          size="small"
          variant="contained"
          onClick={onClaim}
          sx={{ mt: 0.75, minHeight: 36, borderRadius: '999px', fontWeight: 800 }}
        >
          {t('rewards.chests.openAction')}
        </Button>
      )}
      {claimed && (
        <RewardedAdButton
          kind="doubleChest"
          placement="chapter_chest"
          chapterNumber={chapterNumber}
          borderRadius="999px"
          sx={{ mt: 0.75 }}
        />
      )}
    </>
  );
}

export function ChapterStarChestCard(props: ChapterStarChestCardProps): ReactNode {
  const { t } = useTranslation();
  const canClaim =
    !props.claimed && props.chapterStars >= props.requiredStars && Boolean(props.onClaim);
  const progress = Math.min(100, (props.chapterStars / Math.max(1, props.requiredStars)) * 100);
  const statusText = props.claimed
    ? t('rewards.chests.starChest.claimed')
    : canClaim
      ? t('rewards.chests.starChest.readyToOpen')
      : t('rewards.chests.starChest.progress', {
          stars: props.chapterStars,
          required: props.requiredStars,
        });

  return (
    <Box data-testid="rewards-star-chest-card" sx={CARD_SX}>
      <ChestArt kind="etoile" size={58} open={props.claimed} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'primary.main' }}>
          {t('rewards.chests.starChest.title', { chapter: props.chapterNumber })}
        </Typography>
        <LinearProgress variant="determinate" value={progress} sx={BAR_SX} />
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
          {statusText}
        </Typography>
        <StarChestActions
          canClaim={canClaim}
          claimed={props.claimed}
          chapterNumber={props.chapterNumber}
          onClaim={props.onClaim}
        />
      </Box>
    </Box>
  );
}
