import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import Typography from '@mui/material/Typography';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import FavoriteIcon from '@mui/icons-material/Favorite';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import { useTranslation } from 'react-i18next';
import { REWARDS_CONFIG } from '../config/index.js';
import type { ChestItem } from '../model/index.js';
import { computeSpeedUpCost, formatCountdownClock, getRemainingMs } from '../services/index.js';
import { ChestArt } from './ChestArt.js';

export interface PendingChestSheetProps {
  readonly chest: ChestItem | null;
  readonly nowMs: number;
  readonly walletCoins: number;
  readonly onClose: () => void;
  readonly onSpeedUpCoins: (
    chestId: string,
  ) => Promise<{ readonly success: boolean; readonly missingCoins?: number }>;
  readonly videoSlot?: ReactNode;
}

const TILE_SX = {
  flex: 1,
  p: 1,
  borderRadius: '12px',
  bgcolor: 'var(--fas-rewards-neutral-bg)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 0.3,
} as const;

const SPEEDUP_BTN_SX = {
  mt: 1,
  minHeight: 48,
  borderRadius: '999px',
  fontWeight: 800,
  background: 'var(--fas-rewards-gold-btn)',
  color: 'var(--fas-rewards-gold-btn-text)',
  boxShadow: 'var(--fas-rewards-gold-btn-shadow)',
} as const;

function LootPreviewTile(p: {
  readonly icon: ReactNode;
  readonly value: string;
  readonly label: string;
}): ReactNode {
  return (
    <Box sx={TILE_SX}>
      {p.icon}
      <Typography variant="caption" sx={{ fontWeight: 800 }}>
        {p.value}
      </Typography>
      <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.68rem' }}>
        {p.label}
      </Typography>
    </Box>
  );
}

function LootPreviewRow({ kind }: { readonly kind: ChestItem['kind'] }): ReactNode {
  const { t } = useTranslation();
  const rule = REWARDS_CONFIG.chests[kind];
  const bonusVal =
    rule.minBonuses === rule.maxBonuses
      ? `${rule.maxBonuses}`
      : `${rule.minBonuses}–${rule.maxBonuses}`;
  const specialIcon =
    kind === 'or' ? (
      <WorkspacePremiumIcon sx={{ color: 'var(--fas-rewards-gold-border)' }} />
    ) : (
      <FavoriteIcon sx={{ color: 'secondary.main' }} />
    );
  const specialVal = kind === 'or' ? '10%' : kind === 'argent' ? '33%' : '—';
  const specialLbl =
    kind === 'or' ? t('rewards.chests.loot.frameLabel') : t('rewards.chests.loot.lifeLabel');
  return (
    <Box sx={{ display: 'flex', gap: 1, width: '100%' }}>
      <LootPreviewTile
        icon={<MonetizationOnIcon sx={{ color: 'var(--fas-rewards-gold-border)' }} />}
        value={`${rule.minCoins}–${rule.maxCoins}`}
        label={t('rewards.chests.loot.coinsLabel')}
      />
      <LootPreviewTile
        icon={<AutoAwesomeOutlinedIcon sx={{ color: 'primary.main' }} />}
        value={bonusVal}
        label={t('rewards.chests.loot.bonusLabel')}
      />
      <LootPreviewTile icon={specialIcon} value={specialVal} label={specialLbl} />
    </Box>
  );
}

export function PendingChestSheet(props: PendingChestSheetProps): ReactNode {
  const { t } = useTranslation();
  const [errorText, setErrorText] = useState<string | null>(null);
  if (!props.chest) return null;
  const chest = props.chest;
  const remainingMs = getRemainingMs(chest, props.nowMs);
  const cost = computeSpeedUpCost(remainingMs);
  const missing = Math.max(0, cost - props.walletCoins);
  const handleSpeedUp = () => {
    setErrorText(null);
    void props.onSpeedUpCoins(chest.id).then((res) => {
      if (res.success) props.onClose();
      else
        setErrorText(
          t('rewards.chests.insufficientCoins', { missing: res.missingCoins ?? missing }),
        );
    });
  };
  return (
    <Drawer
      anchor="bottom"
      open={Boolean(chest)}
      onClose={props.onClose}
      PaperProps={{ sx: { borderRadius: '22px 22px 0 0', p: 2.5, maxWidth: 440, mx: 'auto' } }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.25 }}>
        <ChestArt kind={chest.kind} size={74} />
        <Typography variant="h6" sx={{ fontWeight: 800 }}>
          {t(`rewards.chests.names.${chest.kind}`)}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 700 }}>
          {formatCountdownClock(remainingMs)}
        </Typography>
        <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', mt: 0.5 }}>
          {t('rewards.chests.possibleLoot')}
        </Typography>
        <LootPreviewRow kind={chest.kind} />
        {errorText ? (
          <Typography variant="caption" color="error" sx={{ fontWeight: 700 }}>
            {errorText}
          </Typography>
        ) : null}
        <Button
          fullWidth
          variant="contained"
          data-testid="pending-chest-speedup-btn"
          onClick={handleSpeedUp}
          sx={SPEEDUP_BTN_SX}
        >
          {t('rewards.chests.openNowCoins', { cost })}
        </Button>
        {props.videoSlot ?? null}
      </Box>
    </Drawer>
  );
}
