import type { CSSProperties, ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { FloatingBadge, SparkSquare } from '../hooks/usePurchaseEffects.js';
import styles from './ShopStyles.module.scss';

export interface ShopPurchaseEffectsProps {
  readonly badges: readonly FloatingBadge[];
  readonly sparks: readonly SparkSquare[];
}

export function ShopPurchaseEffects({ badges, sparks }: ShopPurchaseEffectsProps): ReactNode {
  if (badges.length === 0 && sparks.length === 0) return null;

  return (
    <>
      {badges.map((badge) => (
        <Box
          key={badge.id}
          className={styles.floatFeedback}
          sx={{ left: badge.left, top: badge.top, bgcolor: badge.colorVar }}
        >
          {badge.label}
        </Box>
      ))}
      {sparks.map((spark) => {
        const sparkVars = {
          left: `${spark.left}px`,
          top: `${spark.top}px`,
          width: `${spark.size}px`,
          height: `${spark.size}px`,
          backgroundColor: spark.colorVar,
          '--dx': `${spark.dx}px`,
          '--dy': `${spark.dy}px`,
          '--rot': `${spark.rot}deg`,
        } as CSSProperties;
        return <Box key={spark.id} className={styles.sparkSquare} style={sparkVars} />;
      })}
    </>
  );
}
