import type { CSSProperties, ReactNode } from 'react';
import Box from '@mui/material/Box';
import { getSanctuaryArtUrl } from '../data/sanctuaryAssets.js';
import type { ChapterSanctuary } from '../model/schema.js';
import styles from './SanctuaryArtwork.module.scss';

export interface SanctuaryArtworkProps {
  readonly sanctuary: ChapterSanctuary;
  readonly builtTiers: number;
  readonly width?: number;
  readonly locked?: boolean;
  readonly ghostFocus?: boolean;
  readonly isRising?: boolean;
  readonly showBursts?: boolean;
  readonly alt?: string;
}

const BURST_VECTORS = [
  [-68, -42],
  [-42, -56],
  [-18, -64],
  [18, -64],
  [44, -56],
  [68, -42],
  [-58, -14],
  [58, -14],
  [-48, 12],
  [48, 12],
  [-24, -46],
  [24, -46],
] as const;

const BURST_TONES = [
  styles.burstMango,
  styles.burstLagoon,
  styles.burstRaspberry,
  styles.burstLilac,
] as const;

function resolveActiveArtFile(sanctuary: ChapterSanctuary, builtTiers: number): string {
  if (builtTiers <= 0) return sanctuary.ruinArt;
  return (
    sanctuary.tiers[Math.min(sanctuary.tiers.length, builtTiers) - 1]?.art ?? sanctuary.ruinArt
  );
}

function BurstParticles(): ReactNode {
  return (
    <>
      {BURST_VECTORS.map(([tx, ty], idx) => {
        const tone = BURST_TONES[idx % BURST_TONES.length] ?? '';
        const shape = idx % 2 === 1 ? (styles.burstRound ?? '') : '';
        const customStyle = {
          left: '50%',
          top: '48%',
          '--tx': `${tx}px`,
          '--ty': `${ty}px`,
        } as CSSProperties;
        return (
          <span
            key={idx}
            aria-hidden="true"
            className={`${styles.burstDot ?? ''} ${tone} ${shape}`.trim()}
            style={customStyle}
          />
        );
      })}
    </>
  );
}

function resolveLayerClasses(props: SanctuaryArtworkProps) {
  const layer = styles.layerImg ?? '';
  const riseCls = props.isRising ? (styles.risingImg ?? '') : '';
  return {
    ghostCls:
      `${layer} ${props.ghostFocus ? (styles.ghostFocusImg ?? '') : (styles.ghostImg ?? '')}`.trim(),
    activeCls: `${layer} ${props.ghostFocus ? (styles.ruinMutedImg ?? '') : riseCls}`.trim(),
  };
}

function UnlockedLayers(props: SanctuaryArtworkProps): ReactNode {
  const ghostUrl = getSanctuaryArtUrl(props.sanctuary.ghostArt);
  const activeUrl = getSanctuaryArtUrl(resolveActiveArtFile(props.sanctuary, props.builtTiers));
  const { ghostCls, activeCls } = resolveLayerClasses(props);
  return (
    <>
      {props.builtTiers < 4 && ghostUrl ? (
        <img src={ghostUrl} alt="" aria-hidden="true" className={ghostCls} />
      ) : null}
      <img src={activeUrl} alt={props.alt ?? ''} className={activeCls} />
      {props.showBursts ? (
        <>
          <span aria-hidden="true" className={styles.impactRing ?? ''} />
          <BurstParticles />
        </>
      ) : null}
    </>
  );
}

export function SanctuaryArtwork(props: SanctuaryArtworkProps): ReactNode {
  const width = props.width ?? 250;
  if (props.locked) {
    const ruinUrl = getSanctuaryArtUrl(props.sanctuary.ruinArt);
    return (
      <Box className={styles.root} sx={{ width }}>
        <img
          src={ruinUrl}
          alt={props.alt ?? ''}
          className={`${styles.layerImg ?? ''} ${styles.lockedImg ?? ''}`}
        />
      </Box>
    );
  }
  return (
    <Box className={styles.root} sx={{ width }}>
      <UnlockedLayers {...props} />
    </Box>
  );
}
