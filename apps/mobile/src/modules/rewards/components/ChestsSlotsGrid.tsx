import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import type { ChestItem } from '../model/index.js';
import { isChestReady } from '../services/index.js';
import { EmptySlotCard, PendingSlotCard, ReadySlotCard } from './ChestSlotCards.js';

export interface ChestsSlotsGridProps {
  readonly slots: readonly ChestItem[];
  readonly reserve: ChestItem | null;
  readonly nowMs: number;
  readonly onOpenReady: (chestId: string) => void;
  readonly onSelectPending: (chest: ChestItem) => void;
}

export function ChestsSlotsGrid({
  slots,
  reserve,
  nowMs,
  onOpenReady,
  onSelectPending,
}: ChestsSlotsGridProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 1 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
          {t('rewards.chests.title')}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {t('rewards.chests.oneAtATime')}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', gap: 1 }}>
        {[0, 1, 2].map((idx) => {
          const chest = slots[idx];
          if (!chest) return <EmptySlotCard key={`empty-${idx}`} />;
          if (isChestReady(chest, nowMs)) {
            return <ReadySlotCard key={chest.id} chest={chest} onOpenReady={onOpenReady} />;
          }
          return (
            <PendingSlotCard
              key={chest.id}
              chest={chest}
              nowMs={nowMs}
              onSelectPending={onSelectPending}
            />
          );
        })}
      </Box>
      {reserve ? (
        <Typography
          variant="caption"
          data-testid="rewards-reserve-indicator"
          sx={{
            display: 'block',
            textAlign: 'center',
            mt: 1,
            fontWeight: 700,
            color: 'text.secondary',
          }}
        >
          {t('rewards.chests.reservePending', { count: 1 })}
        </Typography>
      ) : null}
    </Box>
  );
}
