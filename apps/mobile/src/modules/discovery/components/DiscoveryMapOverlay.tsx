import type { MouseEvent, ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import { useTranslation } from 'react-i18next';
import { MascotAvatar, type MascotExpression } from '../../../shared/ui/MascotAvatar/index.js';
import { type DiscoveryId } from '../config/discoveryConfig.js';
import type { ActiveDiscovery } from '../model/schema.js';
import { DiscoveryFlightEffects } from './DiscoveryFlightEffects.js';
import styles from './DiscoveryMapOverlay.module.scss';
import { scrollBackToActiveLevel, useDiscoveryTimeline } from './discoveryMapTimeline.js';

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
  if (discovery.id === 'streakFreeze') return t('discovery.streakFreeze');
  if (discovery.id === 'firstMotif' && discovery.meta?.motifId) {
    return t(`motifs.names.${discovery.meta.motifId}`);
  }
  if (discovery.id === 'league') {
    const div = typeof discovery.meta?.division === 'string' ? discovery.meta.division : 'point';
    return t(`league.divisions.${div}`);
  }
  return null;
}

function GhostSpotlightLayer({ visible }: { readonly visible: boolean }): ReactNode {
  if (!visible) return null;
  return (
    <Box
      aria-hidden="true"
      data-testid="discovery-ghost-spotlight"
      className={styles.ghostSpotlight}
    />
  );
}

function DiscoveryBannerCard(p: {
  readonly id: DiscoveryId;
  readonly label: string | null;
  readonly skipText: string;
  readonly onSkip: (e: MouseEvent) => void;
}): ReactNode {
  return (
    <Box sx={WRAPPER_SX} data-testid="discovery-overlay" data-discovery-id={p.id}>
      <Paper elevation={4} sx={CARD_SX} onClick={(e) => e.stopPropagation()}>
        <MascotAvatar expression={getMascotPose(p.id)} size={42} testId="discovery-mascot" />
        {p.label && (
          <Chip
            size="small"
            color="warning"
            label={p.label}
            data-testid="discovery-label"
            sx={{ fontWeight: 800 }}
          />
        )}
        <Button
          size="small"
          variant="text"
          onClick={p.onSkip}
          data-testid="discovery-skip-btn"
          sx={{ minHeight: 36, fontWeight: 700, textTransform: 'none' }}
        >
          {p.skipText}
        </Button>
      </Paper>
    </Box>
  );
}

export function DiscoveryMapOverlay(props: DiscoveryMapOverlayProps): ReactNode {
  const { discovery, onSkip, onComplete } = props;
  const { t } = useTranslation();
  const { impactReady, isReturning, reduced } = useDiscoveryTimeline(discovery, onComplete);
  if (!discovery) return null;
  const label = resolveLabel(discovery, t);
  const handleSkip = (e: MouseEvent) => {
    e.stopPropagation();
    if (discovery.id === 'sanctuaryGhost') scrollBackToActiveLevel(reduced);
    onSkip();
  };
  return (
    <>
      <GhostSpotlightLayer visible={discovery.id === 'sanctuaryGhost' && !isReturning} />
      <DiscoveryFlightEffects discovery={discovery} impactReady={impactReady} reduced={reduced} />
      <DiscoveryBannerCard
        id={discovery.id}
        label={label}
        skipText={t('discovery.skip')}
        onSkip={handleSkip}
      />
    </>
  );
}
