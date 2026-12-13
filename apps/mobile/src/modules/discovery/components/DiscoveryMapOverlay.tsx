import { useEffect, type MouseEvent, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import { useTranslation } from 'react-i18next';
import { MascotAvatar, type MascotExpression } from '../../../shared/ui/MascotAvatar/index.js';
import { DISCOVERY_TIMINGS, type DiscoveryId } from '../config/discoveryConfig.js';
import type { ActiveDiscovery } from '../model/schema.js';
import styles from './DiscoveryMapOverlay.module.scss';

function isReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface DiscoveryMapOverlayProps {
  readonly discovery: ActiveDiscovery | null;
  readonly onSkip: () => void;
  readonly onComplete: () => void;
}

const WRAPPER_SX = {
  position: 'fixed',
  left: 0,
  right: 0,
  bottom: 'calc(var(--bottom-nav-actual-height, 68px) + 18px)',
  display: 'flex',
  justifyContent: 'center',
  px: 2,
  zIndex: 1320,
  pointerEvents: 'none',
} as const;

const CARD_SX = {
  pointerEvents: 'auto',
  display: 'flex',
  alignItems: 'center',
  gap: 1.25,
  px: 1.5,
  py: 1,
  borderRadius: '18px',
  border: '2px solid',
  borderColor: 'warning.main',
  bgcolor: 'background.paper',
} as const;

function resolveDurationMs(id: DiscoveryId, reduced: boolean): number {
  if (reduced) return DISCOVERY_TIMINGS.reducedHighlightMs;
  if (id === 'sanctuaryGhost') return DISCOVERY_TIMINGS.sanctuaryGhostMs;
  if (id === 'firstStone') return DISCOVERY_TIMINGS.firstStoneSparkleMs;
  return DISCOVERY_TIMINGS.firstMotifBounceMs + DISCOVERY_TIMINGS.firstMotifFlightMs;
}

function scrollDiscoveryTarget(discovery: ActiveDiscovery, reduced: boolean): void {
  if (typeof document === 'undefined') return;
  const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';
  if (discovery.id === 'sanctuaryGhost' || discovery.id === 'firstStone') {
    const chNum = discovery.meta?.chapterNumber ?? 1;
    const el = document.querySelector(`[data-testid="chapter-sanctuary-${chNum}"]`);
    el?.scrollIntoView({ behavior, block: 'center' });
    return;
  }
  if (discovery.id === 'firstMotif') {
    const btn = document.querySelector(`[data-testid="map-carnet-button"]`);
    btn?.scrollIntoView({ behavior, block: 'nearest' });
  }
}

function useDiscoveryAutoDismiss(discovery: ActiveDiscovery | null, onComplete: () => void): void {
  useEffect(() => {
    if (!discovery) return;
    const reduced = isReducedMotion();
    scrollDiscoveryTarget(discovery, reduced);
    const ms = resolveDurationMs(discovery.id, reduced);
    const id = setTimeout(onComplete, ms);
    return () => clearTimeout(id);
  }, [discovery, onComplete]);
}

function getMascotPose(id: DiscoveryId): MascotExpression {
  if (id === 'sanctuaryGhost') return 'lookAt';
  if (id === 'starSlots') return 'point';
  return 'cheer';
}

function resolveLabel(
  discovery: ActiveDiscovery,
  t: (key: string, opts?: Record<string, unknown>) => string,
): string | null {
  if (discovery.id === 'firstStone') return t('discovery.firstStone');
  if (discovery.id === 'firstMotif' && discovery.meta?.motifId) {
    return t(`motifs.names.${discovery.meta.motifId}`);
  }
  return null;
}

function VisualToken({ id }: { readonly id: DiscoveryId }): ReactNode {
  if (id === 'firstStone') {
    return (
      <Box className={styles.flyingCue} data-testid="discovery-stone-fly" aria-hidden="true">
        <AutoAwesomeIcon sx={{ color: 'warning.main', fontSize: 22 }} />
      </Box>
    );
  }
  if (id === 'firstMotif') {
    return (
      <Box
        className={styles.carnetBounceTarget}
        data-testid="discovery-motif-stamp"
        aria-hidden="true"
      >
        <MenuBookOutlinedIcon sx={{ color: 'primary.main', fontSize: 22 }} />
      </Box>
    );
  }
  return null;
}

export function DiscoveryMapOverlay(props: DiscoveryMapOverlayProps): ReactNode {
  const { discovery, onSkip, onComplete } = props;
  const { t } = useTranslation();
  useDiscoveryAutoDismiss(discovery, onComplete);

  if (!discovery) return null;
  const label = resolveLabel(discovery, t);
  const handleSkip = (e: MouseEvent) => {
    e.stopPropagation();
    onSkip();
  };

  return (
    <Box sx={WRAPPER_SX} data-testid="discovery-overlay" data-discovery-id={discovery.id}>
      <Paper elevation={4} sx={CARD_SX} onClick={(e) => e.stopPropagation()}>
        <MascotAvatar
          expression={getMascotPose(discovery.id)}
          size={42}
          testId="discovery-mascot"
        />
        <VisualToken id={discovery.id} />
        {label && (
          <Chip
            size="small"
            color="warning"
            label={label}
            data-testid="discovery-label"
            sx={{ fontWeight: 800 }}
          />
        )}
        <Button
          size="small"
          variant="text"
          onClick={handleSkip}
          data-testid="discovery-skip-btn"
          sx={{ minHeight: 36, fontWeight: 700, textTransform: 'none' }}
        >
          {t('discovery.skip')}
        </Button>
      </Paper>
    </Box>
  );
}
