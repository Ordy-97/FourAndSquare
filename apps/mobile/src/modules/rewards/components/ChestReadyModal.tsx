import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import type { ChestItem } from '../model/index.js';
import { formatDurationShort } from '../services/index.js';
import { ChestArt } from './ChestArt.js';
import styles from './RewardsAnimations.module.scss';

export interface ChestReadyModalProps {
  readonly open: boolean;
  readonly chest: ChestItem | null;
  readonly nextOpening: { readonly chest: ChestItem; readonly remainingMs: number } | null;
  readonly onOpenChest: (chestId: string) => void;
  readonly onLater: (chestId: string) => void;
}

const PAPER_SX = {
  borderRadius: '24px',
  p: 3,
  pt: 8,
  overflow: 'visible',
  position: 'relative',
  maxWidth: 340,
  width: '100%',
  textAlign: 'center',
} as const;

const ART_WRAP_SX = {
  position: 'absolute',
  top: -72,
  left: '50%',
  transform: 'translateX(-50%)',
  width: 170,
  height: 170,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  overflow: 'hidden',
  borderRadius: '999px',
  pointerEvents: 'none',
} as const;

const OPEN_BTN_SX = {
  minHeight: 48,
  borderRadius: '999px',
  fontWeight: 800,
  background: 'var(--fas-rewards-gold-btn)',
  color: 'var(--fas-rewards-gold-btn-text)',
  boxShadow: 'var(--fas-rewards-gold-btn-shadow)',
  mb: 1,
} as const;

function ReadyChestHeader({ kind }: { readonly kind: ChestItem['kind'] }): ReactNode {
  return (
    <Box sx={ART_WRAP_SX}>
      <Box className={styles.raysBackdropGold} aria-hidden="true" />
      <Box className={styles.chestFloat} sx={{ position: 'relative', zIndex: 1 }}>
        <ChestArt kind={kind} size={136} />
      </Box>
    </Box>
  );
}

export function ChestReadyModal(props: ChestReadyModalProps): ReactNode {
  const { t } = useTranslation();
  const { open, chest, nextOpening, onOpenChest, onLater } = props;
  if (!open || !chest) return null;
  const subtitle = nextOpening
    ? t('rewards.chestReady.subtitleNext', {
        nextName: t(`rewards.chests.names.${nextOpening.chest.kind}`),
        time: formatDurationShort(nextOpening.remainingMs),
      })
    : t('rewards.chestReady.subtitleIdle');

  return (
    <Dialog
      open={open}
      onClose={() => onLater(chest.id)}
      data-testid="chest-ready-modal"
      PaperProps={{ sx: PAPER_SX }}
    >
      <ReadyChestHeader kind={chest.kind} />
      <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
        {t('rewards.chestReady.title', { name: t(`rewards.chests.names.${chest.kind}`) })}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5 }}>
        {subtitle}
      </Typography>
      <Button
        fullWidth
        variant="contained"
        data-testid="chest-ready-open-btn"
        onClick={() => onOpenChest(chest.id)}
        sx={OPEN_BTN_SX}
      >
        {t('rewards.chestReady.openAction')}
      </Button>
      <Button
        fullWidth
        variant="text"
        data-testid="chest-ready-later-btn"
        onClick={() => onLater(chest.id)}
        sx={{ minHeight: 44, fontWeight: 800, color: 'primary.main' }}
      >
        {t('rewards.chestReady.laterAction')}
      </Button>
      <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', mt: 0.75 }}>
        {t('rewards.chestReady.footerHint')}
      </Typography>
    </Dialog>
  );
}
