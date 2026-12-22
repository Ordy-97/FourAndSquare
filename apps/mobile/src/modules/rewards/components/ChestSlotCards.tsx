import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import { useTranslation } from 'react-i18next';
import type { ChestItem } from '../model/index.js';
import { formatCountdownClock, getRemainingMs } from '../services/index.js';
import { ChestArt } from './ChestArt.js';
import styles from './RewardsAnimations.module.scss';

const SLOT_BASE_SX = {
  flex: 1,
  minHeight: 150,
  borderRadius: '16px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  p: 1.25,
} as const;

const OPEN_BTN_SX = {
  minHeight: 36,
  borderRadius: '999px',
  fontWeight: 800,
  background: 'var(--fas-rewards-green-btn)',
  color: 'var(--fas-rewards-white)',
} as const;

export function EmptySlotCard(): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        ...SLOT_BASE_SX,
        justifyContent: 'center',
        border: '1.5px dashed var(--fas-rewards-neutral-border)',
        bgcolor: 'var(--fas-rewards-neutral-bg)',
        textAlign: 'center',
        gap: 0.75,
      }}
    >
      <AddIcon sx={{ color: 'text.secondary' }} />
      <Typography
        variant="caption"
        sx={{ color: 'text.secondary', fontWeight: 600, lineHeight: 1.2 }}
      >
        {t('rewards.chests.emptySlot')}
      </Typography>
    </Box>
  );
}

export function ReadySlotCard({
  chest,
  onOpenReady,
}: {
  readonly chest: ChestItem;
  readonly onOpenReady: (id: string) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      data-testid={`reward-slot-ready-${chest.id}`}
      className={styles.slotReadyPulse}
      sx={{
        ...SLOT_BASE_SX,
        justifyContent: 'space-between',
        border: '2px solid var(--fas-rewards-success-main)',
        bgcolor: 'background.paper',
      }}
    >
      <Box className={styles.chestFloat}>
        <ChestArt kind={chest.kind} size={52} />
      </Box>
      <Typography variant="caption" sx={{ fontWeight: 800 }}>
        {t(`rewards.chests.shortNames.${chest.kind}`)}
      </Typography>
      <Button
        size="small"
        fullWidth
        variant="contained"
        data-testid={`reward-open-btn-${chest.id}`}
        onClick={() => onOpenReady(chest.id)}
        sx={OPEN_BTN_SX}
      >
        {t('rewards.chests.openAction')}
      </Button>
    </Box>
  );
}

export function PendingSlotCard({
  chest,
  nowMs,
  onSelectPending,
}: {
  readonly chest: ChestItem;
  readonly nowMs: number;
  readonly onSelectPending: (chest: ChestItem) => void;
}): ReactNode {
  const { t } = useTranslation();
  const remainingMs = getRemainingMs(chest, nowMs);
  const pct = Math.min(
    100,
    Math.max(0, ((chest.durationMs - remainingMs) / chest.durationMs) * 100),
  );
  return (
    <ButtonBase
      data-testid={`reward-slot-pending-${chest.id}`}
      onClick={() => onSelectPending(chest)}
      sx={{
        ...SLOT_BASE_SX,
        justifyContent: 'space-between',
        border: '1.5px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
      }}
    >
      <ChestArt kind={chest.kind} size={52} />
      <Typography variant="caption" sx={{ fontWeight: 800 }}>
        {t(`rewards.chests.shortNames.${chest.kind}`)}
      </Typography>
      <Box sx={{ width: '100%' }}>
        <Typography variant="caption" sx={{ fontWeight: 800, display: 'block', mb: 0.4 }}>
          {formatCountdownClock(remainingMs)}
        </Typography>
        <LinearProgress
          variant="determinate"
          value={pct}
          sx={{ height: 6, borderRadius: 3, bgcolor: 'var(--fas-rewards-ring-track)' }}
        />
      </Box>
    </ButtonBase>
  );
}
