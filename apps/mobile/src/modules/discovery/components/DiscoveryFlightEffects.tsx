import { useLayoutEffect, useState, type CSSProperties, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import type { ActiveDiscovery } from '../model/schema.js';
import styles from './DiscoveryMapOverlay.module.scss';

interface FlightCoords {
  readonly startX: number;
  readonly startY: number;
  readonly dx: number;
  readonly dy: number;
}

function measureStoneFlight(chNum: number): FlightCoords {
  const rect = document
    .querySelector(`[data-testid="chapter-sanctuary-${chNum}"]`)
    ?.getBoundingClientRect();
  const startX = window.innerWidth * 0.5;
  const startY = 175;
  const endX = rect ? rect.left + rect.width * 0.5 : startX;
  const endY = rect ? rect.top + rect.height * 0.42 : window.innerHeight * 0.52;
  return { startX, startY, dx: endX - startX, dy: endY - startY };
}

function measureMotifFlight(): FlightCoords {
  const rect = document.querySelector(`[data-testid="map-carnet-button"]`)?.getBoundingClientRect();
  const startX = window.innerWidth * 0.5;
  const startY = window.innerHeight * 0.56;
  const endX = rect ? rect.left + rect.width * 0.5 : window.innerWidth - 34;
  const endY = rect ? rect.top + rect.height * 0.5 : 96;
  return { startX, startY, dx: endX - startX, dy: endY - startY };
}

function measureFlight(discovery: ActiveDiscovery): FlightCoords | null {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;
  if (discovery.id === 'firstStone') return measureStoneFlight(discovery.meta?.chapterNumber ?? 1);
  if (discovery.id === 'firstMotif') return measureMotifFlight();
  return null;
}

function buildFlightStyle(coords: FlightCoords, isStone: boolean): CSSProperties {
  return {
    left: `${coords.startX}px`,
    top: `${coords.startY}px`,
    '--dx': `${coords.dx}px`,
    '--dy': `${coords.dy}px`,
    '--arc-x': `${coords.dx * 0.25}px`,
    '--arc-y': `${isStone ? -40 : coords.dy * 0.35}px`,
  } as CSSProperties;
}

export function DiscoveryFlightEffects({
  discovery,
  impactReady,
  reduced,
}: {
  readonly discovery: ActiveDiscovery;
  readonly impactReady: boolean;
  readonly reduced: boolean;
}): ReactNode {
  const [coords, setCoords] = useState<FlightCoords | null>(null);
  useLayoutEffect(() => {
    if (reduced || impactReady) {
      setCoords(null);
      return;
    }
    const timer = setTimeout(() => setCoords(measureFlight(discovery)), 340);
    return () => clearTimeout(timer);
  }, [discovery, impactReady, reduced]);

  if (!coords || impactReady || reduced) return null;
  const isStone = discovery.id === 'firstStone';
  const tokenCls = isStone ? (styles.stoneToken ?? '') : (styles.motifToken ?? '');
  return (
    <Box
      aria-hidden="true"
      data-testid={isStone ? 'discovery-stone-fly' : 'discovery-motif-stamp'}
      className={`${styles.flightToken ?? ''} ${tokenCls}`.trim()}
      style={buildFlightStyle(coords, isStone)}
    >
      {isStone ? (
        <AutoAwesomeIcon sx={{ color: 'var(--fas-mascot-gold)', fontSize: 18 }} />
      ) : (
        <MenuBookOutlinedIcon color="primary" sx={{ fontSize: 20 }} />
      )}
    </Box>
  );
}
