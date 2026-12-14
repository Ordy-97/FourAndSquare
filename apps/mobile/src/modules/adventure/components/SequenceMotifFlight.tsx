import { useLayoutEffect, useState, type CSSProperties, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { MotifId } from '@fourandsquare/game-core';
import { MotifPictogram } from '../../motifs/index.js';
import styles from './SequenceMotifFlight.module.scss';

interface MotifFlightCoords {
  readonly startX: number;
  readonly startY: number;
  readonly dx: number;
  readonly dy: number;
}

function measureMotifCoords(fromLevel?: number): MotifFlightCoords {
  const srcEl = fromLevel
    ? document.querySelector(`[data-testid="level-node-${fromLevel}"]`)
    : null;
  const srcRect = srcEl?.getBoundingClientRect();
  const destRect = document
    .querySelector('[data-testid="map-carnet-button"]')
    ?.getBoundingClientRect();
  const startX = srcRect ? srcRect.left + srcRect.width * 0.5 : window.innerWidth * 0.5;
  const startY = srcRect ? srcRect.top + srcRect.height * 0.5 : window.innerHeight * 0.55;
  const endX = destRect ? destRect.left + destRect.width * 0.5 : window.innerWidth - 34;
  const endY = destRect ? destRect.top + destRect.height * 0.5 : 96;
  return { startX, startY, dx: endX - startX, dy: endY - startY };
}

export function SequenceMotifFlight({
  active,
  motifId,
  fromLevel,
}: {
  readonly active: boolean;
  readonly motifId?: MotifId;
  readonly fromLevel?: number;
}): ReactNode {
  const [coords, setCoords] = useState<MotifFlightCoords | null>(null);

  useLayoutEffect(() => {
    if (!active || !motifId || typeof window === 'undefined') {
      setCoords(null);
      return;
    }
    setCoords(measureMotifCoords(fromLevel));
  }, [active, motifId, fromLevel]);

  if (!active || !motifId || !coords) return null;
  const style = {
    left: `${coords.startX}px`,
    top: `${coords.startY}px`,
    '--dx': `${coords.dx}px`,
    '--dy': `${coords.dy}px`,
    '--arc-x': `${coords.dx * 0.25}px`,
    '--arc-y': `${coords.dy * 0.35 - 24}px`,
  } as CSSProperties;

  return (
    <Box
      aria-hidden="true"
      data-testid="sequence-motif-flight"
      className={styles.motifToken}
      style={style}
    >
      <MotifPictogram motifId={motifId} filled size={20} />
    </Box>
  );
}
