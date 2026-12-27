import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { buildLootEntries, type LootRevealEntry } from './chestLootEntries.js';
import styles from './RewardsAnimations.module.scss';

export { buildLootEntries, type LootRevealEntry };

const SPARK_COLORS = [
  'var(--fas-rewards-spark-gold)',
  'var(--fas-rewards-spark-blue)',
  'var(--fas-rewards-spark-coral)',
  'var(--fas-rewards-spark-green)',
] as const;

const REVEAL_CARD_SX = {
  p: 3,
  borderRadius: '22px',
  bgcolor: 'background.paper',
  color: 'text.primary',
  minWidth: 250,
  maxWidth: 310,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 1,
  cursor: 'pointer',
  textAlign: 'center',
} as const;

const SUMMARY_TILE_SX = {
  p: 1.5,
  borderRadius: '16px',
  bgcolor: 'background.paper',
  color: 'text.primary',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 0.5,
  textAlign: 'center',
} as const;

const SUPER_BTN_SX = {
  minHeight: 48,
  borderRadius: '999px',
  fontWeight: 800,
  background: 'var(--fas-rewards-gold-btn)',
  color: 'var(--fas-rewards-gold-btn-text)',
  boxShadow: 'var(--fas-rewards-gold-btn-shadow)',
} as const;

export function ChestSparkBurstLayer(): ReactNode {
  return (
    <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} aria-hidden="true">
      {Array.from({ length: 16 }, (_, idx) => {
        const angle = (idx / 16) * Math.PI * 2;
        const dist = idx % 2 === 0 ? 112 : 76;
        return (
          <Box
            key={idx}
            className={styles.sparkParticle}
            style={{
              backgroundColor: SPARK_COLORS[idx % SPARK_COLORS.length],
              ['--spark-x' as string]: `${Math.round(Math.cos(angle) * dist)}px`,
              ['--spark-y' as string]: `${Math.round(Math.sin(angle) * dist)}px`,
            }}
          />
        );
      })}
    </Box>
  );
}

export function LootRevealStage({
  entry,
  onNext,
}: {
  readonly entry: LootRevealEntry;
  readonly onNext: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      key={entry.id}
      onClick={onNext}
      data-testid="chest-open-reveal-card"
      className={styles.lootCardEnter}
      sx={REVEAL_CARD_SX}
    >
      {entry.icon}
      <Typography variant="h6" sx={{ fontWeight: 800 }}>
        {entry.title}
      </Typography>
      {entry.subtitle ? (
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {entry.subtitle}
        </Typography>
      ) : null}
      <Typography variant="caption" sx={{ opacity: 0.7, mt: 0.5 }}>
        {t('rewards.chestOpen.tapToContinue')}
      </Typography>
    </Box>
  );
}

export function LootSummaryStage({
  entries,
  nextHint,
  onDone,
}: {
  readonly entries: readonly LootRevealEntry[];
  readonly nextHint: string | null;
  readonly onDone: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      data-testid="chest-open-summary"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
        width: '100%',
        maxWidth: 330,
      }}
    >
      <Box
        sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.25, width: '100%' }}
      >
        {entries.map((entry) => (
          <Box key={entry.id} sx={SUMMARY_TILE_SX}>
            {entry.icon}
            <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
              {entry.title}
            </Typography>
          </Box>
        ))}
      </Box>
      {nextHint ? (
        <Typography
          variant="caption"
          sx={{ color: 'var(--fas-rewards-white)', opacity: 0.85, textAlign: 'center' }}
        >
          {nextHint}
        </Typography>
      ) : null}
      <Button
        fullWidth
        variant="contained"
        data-testid="chest-open-super-btn"
        onClick={onDone}
        sx={SUPER_BTN_SX}
      >
        {t('rewards.chestOpen.superAction')}
      </Button>
    </Box>
  );
}
