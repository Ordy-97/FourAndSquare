import { useEffect, useRef, useState, type ReactNode } from 'react';
import { detectMotifs, type BonusId, type GameState, type MotifId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { isFeatureEnabled } from '../../../../shared/config/index.js';
import { MotifPictogram } from '../../../motifs/index.js';
import styles from './ObjectiveMotifBadge.module.scss';

export interface ObjectiveMotifBadgeProps {
  readonly motifId?: MotifId;
  readonly gameState: GameState;
  readonly history?: readonly GameState[];
  readonly bonusUsed?: readonly BonusId[];
  readonly endOutcome?: 'victory' | 'defeat' | null;
}

export function isMotifAchievedInMatch(props: ObjectiveMotifBadgeProps): boolean {
  if (!props.motifId || !isFeatureEnabled('motifs')) return false;
  if (props.motifId === 'cool') {
    const won = props.endOutcome === 'victory' || Boolean(props.gameState.endResult.isVictory);
    return won && (props.bonusUsed?.length ?? 0) === 0;
  }
  const detected = detectMotifs(props.history ?? [], props.gameState, {
    localPlayer: 'player1',
    bonusUsed: props.bonusUsed,
  });
  return detected.some((m) => m.motifId === props.motifId && m.count > 0);
}

export function ObjectiveMotifBadge(props: ObjectiveMotifBadgeProps): ReactNode {
  const { t } = useTranslation();
  const achieved = isMotifAchievedInMatch(props);
  const prevRef = useRef(achieved);
  const [stamping, setStamping] = useState(false);

  useEffect(() => {
    if (achieved && !prevRef.current) {
      setStamping(true);
      const timer = setTimeout(() => setStamping(false), 600);
      prevRef.current = achieved;
      return () => clearTimeout(timer);
    }
    prevRef.current = achieved;
    return undefined;
  }, [achieved]);

  if (!props.motifId || !isFeatureEnabled('motifs')) return null;

  return (
    <span
      data-testid="objective-motif-badge"
      data-motif-id={props.motifId}
      data-motif-achieved={String(achieved)}
      aria-label={t(`motifs.names.${props.motifId}`)}
      className={`${styles.badge} ${achieved ? styles.achieved : ''}`}
    >
      <MotifPictogram motifId={props.motifId} filled={achieved} size={15} />
      {stamping ? <span data-testid="motif-stamp-fly" className={styles.stamp} /> : null}
    </span>
  );
}
