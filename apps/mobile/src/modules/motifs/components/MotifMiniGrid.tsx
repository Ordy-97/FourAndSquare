import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { MotifId } from '@fourandsquare/game-core';
import styles from './MotifMiniGrid.module.scss';
import { MOTIF_SCENES, type MiniDot, type MotifMiniGridScene } from './MotifMiniGridData.js';

const COORDS = [24, 60, 96] as const;

function Backdrop(): ReactNode {
  return (
    <>
      {COORDS.map((c) => (
        <g key={c}>
          <line x1={24} y1={c} x2={96} y2={c} className={styles.gridLine} />
          <line x1={c} y1={24} x2={c} y2={96} className={styles.gridLine} />
        </g>
      ))}
      {COORDS.flatMap((y) =>
        COORDS.map((x) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={2.5} className={styles.baseDot} />
        )),
      )}
    </>
  );
}

function getDotClass(tone: MiniDot['tone']): string {
  if (tone === 'opponent') return styles.opponentDot ?? '';
  if (tone === 'gold') return styles.goldDot ?? '';
  if (tone === 'finish') return styles.finishDot ?? '';
  return styles.playerDot ?? '';
}

function SceneLayers({ scene }: { readonly scene: MotifMiniGridScene }): ReactNode {
  return (
    <>
      {scene.threats?.map((sq, idx) => (
        <rect
          key={`t-${idx}`}
          x={sq.x}
          y={sq.y}
          width={sq.size}
          height={sq.size}
          className={styles.opponentThreat}
        />
      ))}
      {scene.squares.map((sq, idx) => (
        <rect
          key={`s-${idx}`}
          x={sq.x}
          y={sq.y}
          width={sq.size}
          height={sq.size}
          className={styles.playerSquare}
        />
      ))}
      {scene.path ? <path d={scene.path} className={styles.accentArrow} /> : null}
      {scene.dots.map((dot, idx) => (
        <g key={`d-${idx}`}>
          {dot.tone === 'finish' ? (
            <circle cx={dot.x} cy={dot.y} r={8.5} className={styles.finishRing} />
          ) : null}
          <circle cx={dot.x} cy={dot.y} r={5} className={getDotClass(dot.tone)} />
        </g>
      ))}
    </>
  );
}

export interface MotifMiniGridProps {
  readonly motifId: MotifId;
  readonly replayKey?: number;
}

export function MotifMiniGrid({ motifId, replayKey = 0 }: MotifMiniGridProps): ReactNode {
  return (
    <Box aria-hidden="true" data-testid={`motif-minigrid-${motifId}`} className={styles.gridBox}>
      <svg key={replayKey} viewBox="0 0 120 120" className={styles.svg}>
        <Backdrop />
        <SceneLayers scene={MOTIF_SCENES[motifId]} />
      </svg>
    </Box>
  );
}
