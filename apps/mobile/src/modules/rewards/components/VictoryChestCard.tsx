import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import { useTranslation } from 'react-i18next';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import type { TimedChestKind } from '../config/index.js';
import type { ChestDropReason } from '../model/index.js';
import { ChestArt } from './ChestArt.js';
import styles from './RewardsAnimations.module.scss';

export interface VictoryChestSummary {
  readonly kind?: TimedChestKind;
  readonly reason?: ChestDropReason;
  readonly full?: boolean;
}

export interface VictoryChestCardProps {
  readonly summary?: VictoryChestSummary | null;
  readonly onOpenRewards?: () => void;
}

const FULL_CARD_SX = {
  display: 'flex',
  alignItems: 'center',
  gap: 1.25,
  p: 1.25,
  mb: 1.25,
  borderRadius: '14px',
  bgcolor: 'var(--fas-rewards-neutral-bg)',
  border: '1px solid var(--fas-rewards-neutral-border)',
} as const;

const EARNED_CARD_SX = {
  display: 'flex',
  alignItems: 'center',
  gap: 1.25,
  p: 1.25,
  mb: 1.25,
  borderRadius: '14px',
  bgcolor: 'var(--fas-rewards-success-bg)',
  border: '1.5px solid var(--fas-rewards-success-border)',
} as const;

function FullSlotsCard({ onOpenRewards }: { readonly onOpenRewards?: () => void }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box data-testid="victory-chest-full-card" sx={FULL_CARD_SX}>
      <Inventory2OutlinedIcon sx={{ color: 'text.secondary' }} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="caption" sx={{ fontWeight: 800, display: 'block' }}>
          {t('rewards.chests.slotsFull')}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
          {t('rewards.chests.slotsFullDetail')}
        </Typography>
      </Box>
      {onOpenRewards ? (
        <Button size="small" onClick={onOpenRewards} sx={{ minHeight: 36, fontWeight: 800 }}>
          {t('rewards.title')}
        </Button>
      ) : null}
    </Box>
  );
}

export function VictoryChestCard({ summary, onOpenRewards }: VictoryChestCardProps): ReactNode {
  const { t } = useTranslation();
  if (!isFeatureEnabled('rewards') || !summary) return null;
  if (summary.full) return <FullSlotsCard onOpenRewards={onOpenRewards} />;
  if (!summary.kind || !summary.reason) return null;
  const chestName = t(`rewards.chests.names.${summary.kind}`);
  const reasonLabel = t(`rewards.chests.reasons.${summary.reason}`);
  return (
    <Box data-testid="victory-chest-earned-card" sx={EARNED_CARD_SX}>
      <Box className={styles.victoryChestDrop}>
        <ChestArt kind={summary.kind} size={46} />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
          {t('rewards.chests.earnedTitle', { name: chestName })}
        </Typography>
        <Typography
          variant="caption"
          sx={{ color: 'var(--fas-rewards-success-text)', fontWeight: 600 }}
        >
          {reasonLabel} · {t('rewards.chests.storedInRewards')}
        </Typography>
      </Box>
    </Box>
  );
}
