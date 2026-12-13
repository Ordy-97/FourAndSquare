import type { ReactNode } from 'react';
import styles from './MotifMiniGrid.module.scss';
import type { MiniBadge } from './MotifMiniGridData.js';

function PillBadge({ badge }: { readonly badge: MiniBadge }): ReactNode {
  const width = badge.width ?? 28;
  const height = 20;
  const cls =
    badge.tone === 'gold'
      ? styles.badgeGold
      : badge.tone === 'success'
        ? styles.badgeSuccess
        : styles.badgePrimary;
  return (
    <g className={styles.badgeGroup}>
      <rect
        x={badge.x - width / 2}
        y={badge.y - height / 2}
        width={width}
        height={height}
        rx={10}
        className={cls}
      />
      <text x={badge.x} y={badge.y} className={styles.badgeText}>
        {badge.label}
      </text>
    </g>
  );
}

function BlockShieldMark({ x, y }: { readonly x: number; readonly y: number }): ReactNode {
  return (
    <g>
      <circle cx={x} cy={y} r={10.5} className={styles.blockShield} />
      <line x1={38} y1={38} x2={62} y2={62} className={styles.blockCross} />
      <line x1={62} y1={38} x2={38} y2={62} className={styles.blockCross} />
    </g>
  );
}

function NoBonusMark({ x, y }: { readonly x: number; readonly y: number }): ReactNode {
  const d = `M${x - 1} ${y - 7} L${x - 6} ${y + 1} H${x - 1} L${x - 3} ${y + 7} L${x + 4} ${y - 1} H${x - 1} Z`;
  return (
    <g className={styles.badgeGroup}>
      <rect x={x - 16} y={y - 12} width={32} height={24} rx={12} className={styles.coolBg} />
      <path d={d} className={styles.coolBolt} />
      <line x1={x - 10} y1={y + 8} x2={x + 8} y2={y - 8} className={styles.coolSlash} />
    </g>
  );
}

export function OverlayExtrasLayer({
  arrowPath,
  badge,
  blockAt,
  showNoBonus,
}: {
  readonly arrowPath?: string;
  readonly badge?: MiniBadge;
  readonly blockAt?: { readonly x: number; readonly y: number };
  readonly showNoBonus?: { readonly x: number; readonly y: number };
}): ReactNode {
  return (
    <>
      {arrowPath ? <path d={arrowPath} className={styles.accentArrow} /> : null}
      {blockAt ? <BlockShieldMark x={blockAt.x} y={blockAt.y} /> : null}
      {showNoBonus ? <NoBonusMark x={showNoBonus.x} y={showNoBonus.y} /> : null}
      {badge ? <PillBadge badge={badge} /> : null}
    </>
  );
}
