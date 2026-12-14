import { useEffect, type MouseEvent, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import { useTranslation } from 'react-i18next';
import { MascotAvatar, type MascotExpression } from '../../../shared/ui/MascotAvatar/index.js';
import { DISCOVERY_TIMINGS, type DiscoveryId } from '../config/discoveryConfig.js';
import { useDiscoveryStore } from '../hooks/useDiscoveryStore.js';
import type { ActiveDiscovery } from '../model/schema.js';
import { DiscoveryFlightEffects } from './DiscoveryFlightEffects.js';

export interface DiscoveryMapOverlayProps {
  readonly discovery: ActiveDiscovery | null;
  readonly onSkip: () => void;
  readonly onComplete: () => void;
}

const WRAPPER_SX = {
  position: 'fixed',
  left: 0,
  right: 0,
  top: 'calc(var(--safe-area-top, 0px) + 64px)',
  display: 'flex',
  justifyContent: 'center',
  pl: 1.5,
  pr: 7,
  zIndex: 1320,
  pointerEvents: 'none',
} as const;

const CARD_SX = {
  pointerEvents: 'auto',
  display: 'flex',
  alignItems: 'center',
  gap: 1.25,
  px: 1.5,
  py: 0.75,
  borderRadius: '18px',
  border: '2px solid',
  borderColor: 'warning.main',
  bgcolor: 'background.paper',
} as const;

function isReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function resolveDurations(id: DiscoveryId, reduced: boolean) {
  if (reduced) return { impactMs: 0, totalMs: DISCOVERY_TIMINGS.reducedHighlightMs };
  const scrollSettleMs = 340;
  if (id === 'firstStone') {
    const impactMs = scrollSettleMs + DISCOVERY_TIMINGS.firstStoneFlightMs;
    return { impactMs, totalMs: impactMs + DISCOVERY_TIMINGS.firstStoneSparkleMs };
  }
  if (id === 'firstMotif') {
    const impactMs = scrollSettleMs + DISCOVERY_TIMINGS.firstMotifFlightMs;
    return { impactMs, totalMs: impactMs + DISCOVERY_TIMINGS.firstMotifBounceMs };
  }
  return { impactMs: 0, totalMs: DISCOVERY_TIMINGS.sanctuaryGhostMs };
}

function scrollDiscoveryTarget(discovery: ActiveDiscovery, reduced: boolean): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';
  if (discovery.id === 'sanctuaryGhost' || discovery.id === 'firstStone') {
    const chNum = discovery.meta?.chapterNumber ?? 1;
    document
      .querySelector(`[data-testid="chapter-sanctuary-${chNum}"]`)
      ?.scrollIntoView({ behavior, block: 'center' });
  } else if (discovery.id === 'firstMotif') {
    window.scrollTo({ top: 0, behavior });
  }
}

function useDiscoveryTimeline(
  discovery: ActiveDiscovery | null,
  onComplete: () => void,
): { readonly impactReady: boolean; readonly reduced: boolean } {
  const impactReady = useDiscoveryStore((s) => s.isImpactReady);
  const reduced = isReducedMotion();

  useEffect(() => {
    if (!discovery) return;
    const setReady = (ready: boolean) => useDiscoveryStore.setState({ isImpactReady: ready });
    const scrollTimer = setTimeout(() => scrollDiscoveryTarget(discovery, reduced), 20);
    const { impactMs, totalMs } = resolveDurations(discovery.id, reduced);
    const impactTimer = impactMs > 0 ? setTimeout(() => setReady(true), impactMs) : null;
    if (impactMs === 0) setReady(true);
    const doneTimer = setTimeout(onComplete, totalMs);
    return () => {
      clearTimeout(scrollTimer);
      if (impactTimer) clearTimeout(impactTimer);
      clearTimeout(doneTimer);
    };
  }, [discovery, reduced, onComplete]);

  return { impactReady, reduced };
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

export function DiscoveryMapOverlay(props: DiscoveryMapOverlayProps): ReactNode {
  const { discovery, onSkip, onComplete } = props;
  const { t } = useTranslation();
  const { impactReady, reduced } = useDiscoveryTimeline(discovery, onComplete);

  if (!discovery) return null;
  const label = resolveLabel(discovery, t);
  const handleSkip = (e: MouseEvent) => {
    e.stopPropagation();
    onSkip();
  };

  return (
    <>
      <DiscoveryFlightEffects discovery={discovery} impactReady={impactReady} reduced={reduced} />
      <Box sx={WRAPPER_SX} data-testid="discovery-overlay" data-discovery-id={discovery.id}>
        <Paper elevation={4} sx={CARD_SX} onClick={(e) => e.stopPropagation()}>
          <MascotAvatar
            expression={getMascotPose(discovery.id)}
            size={42}
            testId="discovery-mascot"
          />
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
    </>
  );
}
