import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { MotifId } from '@fourandsquare/game-core';
import styles from './MotifMiniGrid.module.scss';
import { MOTIF_SCENES } from './MotifMiniGridData.js';
import { BackdropLayer, DotsLayer, SquaresAndThreatsLayer } from './MotifMiniGridLayers.js';
import { OverlayExtrasLayer } from './MotifMiniGridOverlays.js';

export interface MotifMiniGridProps {
  readonly motifId: MotifId;
  readonly replayKey?: number;
  readonly size?: 'md' | 'lg';
  readonly loop?: boolean;
}

export function MotifMiniGrid({
  motifId,
  replayKey = 0,
  size = 'md',
  loop = false,
}: MotifMiniGridProps): ReactNode {
  const scene = MOTIF_SCENES[motifId];
  const sizeClass = size === 'lg' ? styles.gridBoxLg : '';
  const className =
    `${styles.gridBox ?? ''} ${sizeClass ?? ''} ${loop ? (styles.loop ?? '') : ''}`.trim();
  return (
    <Box aria-hidden="true" data-testid={`motif-minigrid-${motifId}`} className={className}>
      <svg key={replayKey} viewBox="0 0 140 140" className={styles.svg}>
        <BackdropLayer gridX={scene.gridX} gridY={scene.gridY} />
        <SquaresAndThreatsLayer squares={scene.squares} threats={scene.threats} />
        <DotsLayer dots={scene.dots} />
        <OverlayExtrasLayer
          arrowPath={scene.arrowPath}
          badge={scene.badge}
          blockAt={scene.blockAt}
          showNoBonus={scene.showNoBonus}
        />
      </svg>
    </Box>
  );
}
