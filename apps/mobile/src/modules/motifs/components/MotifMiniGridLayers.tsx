import type { ReactNode } from 'react';
import styles from './MotifMiniGrid.module.scss';
import type { MiniDot, MiniSquareShape, MiniThreatShape } from './MotifMiniGridData.js';

function getSquareClass(sq: MiniSquareShape): string {
  if (sq.phase === 'pre') return styles.preSquare ?? '';
  if (sq.phase === 'opponent') return styles.opponentSquare ?? '';
  const delay = sq.delayStep === 1 ? styles.winDelay1 : sq.delayStep === 2 ? styles.winDelay2 : '';
  return `${styles.winSquare ?? ''} ${delay ?? ''}`.trim();
}

export function BackdropLayer({
  gridX,
  gridY,
}: {
  readonly gridX: readonly number[];
  readonly gridY: readonly number[];
}): ReactNode {
  const minX = gridX[0] ?? 30;
  const maxX = gridX[gridX.length - 1] ?? 110;
  const minY = gridY[0] ?? 30;
  const maxY = gridY[gridY.length - 1] ?? 110;
  return (
    <>
      {gridY.map((y) => (
        <line key={`hy-${y}`} x1={minX} y1={y} x2={maxX} y2={y} className={styles.gridLine} />
      ))}
      {gridX.map((x) => (
        <line key={`vx-${x}`} x1={x} y1={minY} x2={x} y2={maxY} className={styles.gridLine} />
      ))}
      {gridY.flatMap((y) =>
        gridX.map((x) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={2.3} className={styles.baseDot} />
        )),
      )}
    </>
  );
}

export function SquaresAndThreatsLayer({
  squares,
  threats,
}: {
  readonly squares: readonly MiniSquareShape[];
  readonly threats?: readonly MiniThreatShape[];
}): ReactNode {
  return (
    <>
      {threats?.map((th, idx) => (
        <rect
          key={`th-${idx}`}
          x={th.x}
          y={th.y}
          width={th.size}
          height={th.size}
          rx={3}
          className={th.owner === 'player' ? styles.playerThreat : styles.opponentThreat}
        />
      ))}
      {squares.map((sq, idx) => (
        <rect
          key={`sq-${idx}`}
          x={sq.x}
          y={sq.y}
          width={sq.size}
          height={sq.size}
          rx={3}
          className={getSquareClass(sq)}
        />
      ))}
    </>
  );
}

function DotNode({ dot }: { readonly dot: MiniDot }): ReactNode {
  if (dot.tone === 'key') {
    return (
      <g>
        <circle cx={dot.x} cy={dot.y} r={10} className={styles.keyRing} />
        <circle cx={dot.x} cy={dot.y} r={5.4} className={styles.keyDot} />
      </g>
    );
  }
  if (dot.tone === 'target') {
    return (
      <g>
        <circle cx={dot.x} cy={dot.y} r={8} className={styles.targetRing} />
        <circle cx={dot.x} cy={dot.y} r={3} className={styles.targetCore} />
      </g>
    );
  }
  if (dot.tone === 'gold') {
    return (
      <g>
        <circle cx={dot.x} cy={dot.y} r={8} className={styles.goldHalo} />
        <circle cx={dot.x} cy={dot.y} r={5} className={styles.goldDot} />
      </g>
    );
  }
  const cls = dot.tone === 'opponent' ? styles.opponentDot : styles.playerDot;
  return <circle cx={dot.x} cy={dot.y} r={5} className={cls} />;
}

export function DotsLayer({ dots }: { readonly dots: readonly MiniDot[] }): ReactNode {
  return (
    <>
      {dots.map((dot, idx) => (
        <DotNode key={`d-${idx}`} dot={dot} />
      ))}
    </>
  );
}
