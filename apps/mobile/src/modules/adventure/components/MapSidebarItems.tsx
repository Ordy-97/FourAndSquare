import type { ReactNode } from 'react';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useDiscoveryStore } from '../../discovery/index.js';
import { SANCTUARY_TIER_COUNT, useSanctuary } from '../../sanctuary/index.js';
import { useResultSequenceStore } from '../store/resultSequenceStore.js';

const SIDEBAR_ICON_BTN_SX = {
  color: 'primary.main',
  minWidth: 40,
  minHeight: 40,
  borderRadius: '10px',
} as const;

function formatSanctuaryBadge(builtTiers: number, stones: number): string {
  if (builtTiers >= SANCTUARY_TIER_COUNT && stones > 0) return `+${stones}`;
  return `${builtTiers}/${SANCTUARY_TIER_COUNT}`;
}

function buildSanctuaryBtnSx(colorKey?: string | null) {
  const accentColor = colorKey
    ? `var(--mui-palette-chapters-${colorKey}-accent, var(--mui-palette-primary-main))`
    : undefined;
  return {
    ...SIDEBAR_ICON_BTN_SX,
    ...(accentColor ? { color: accentColor } : {}),
    flexDirection: 'column' as const,
    gap: 0.15,
    py: 0.5,
  };
}

export function MapSanctuarySidebarItem({
  chapterId,
  colorKey,
}: {
  readonly chapterId: string;
  readonly colorKey?: string | null;
}): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { progress } = useSanctuary();
  const chapProg = progress[chapterId];
  const badge = formatSanctuaryBadge(chapProg?.builtTiers ?? 0, chapProg?.stones ?? 0);
  const resolvedColorKey = colorKey ?? chapterId;

  return (
    <Tooltip title={t('sanctuary.viewSanctuary')} placement="left" arrow>
      <IconButton
        size="small"
        aria-label={t('sanctuary.viewSanctuary')}
        onClick={(e) => {
          e.stopPropagation();
          void navigate(`/sanctuary/${chapterId}`);
        }}
        data-testid="map-sanctuary-button"
        data-tour="map-sanctuary-card"
        data-chapter-color={resolvedColorKey}
        sx={buildSanctuaryBtnSx(resolvedColorKey)}
      >
        <AccountBalanceOutlinedIcon fontSize="small" />
        <Typography
          component="span"
          variant="caption"
          sx={{ fontSize: '0.62rem', fontWeight: 800, color: 'text.secondary', lineHeight: 1 }}
        >
          {badge}
        </Typography>
      </IconButton>
    </Tooltip>
  );
}

export function MapShopSidebarItem(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <Tooltip title={t('shop.title')} placement="left" arrow>
      <IconButton
        size="small"
        aria-label={t('shop.title')}
        onClick={(e) => {
          e.stopPropagation();
          void navigate('/shop');
        }}
        data-testid="map-shop-button"
        data-tour="map-shop-card"
        sx={SIDEBAR_ICON_BTN_SX}
      >
        <StorefrontOutlinedIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  );
}

export function MapCarnetSidebarItem(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isFirstMotif = useDiscoveryStore((s) => s.activeDiscovery?.id === 'firstMotif');
  const isImpactReady = useDiscoveryStore((s) => s.isImpactReady);
  const isSeqAbsorbing = useResultSequenceStore((s) => Boolean(s.isMotifAbsorbing));
  const swell = (isFirstMotif && isImpactReady) || isSeqAbsorbing;
  return (
    <Tooltip title={t('motifs.title')} placement="left" arrow>
      <IconButton
        size="small"
        aria-label={t('motifs.title')}
        onClick={(e) => {
          e.stopPropagation();
          void navigate('/carnet');
        }}
        data-testid="map-carnet-button"
        data-tour="map-carnet-card"
        data-discovery-bounce={isFirstMotif ? 'firstMotif' : undefined}
        data-motif-absorb={swell ? 'true' : undefined}
        sx={{
          ...SIDEBAR_ICON_BTN_SX,
          '@keyframes carnetAbsorbSwell': {
            '0%': { transform: 'scale(1)' },
            '38%': { transform: 'scale(1.38)' },
            '72%': { transform: 'scale(0.95)' },
            '100%': { transform: 'scale(1)' },
          },
          animation: swell ? 'carnetAbsorbSwell 0.52s cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
          boxShadow: swell ? '0 0 0 3px var(--mui-palette-primary-main)' : 'none',
          '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
        }}
      >
        <MenuBookOutlinedIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  );
}
