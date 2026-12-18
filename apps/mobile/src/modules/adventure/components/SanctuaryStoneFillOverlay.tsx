import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';
import { CornerstoneIcon, SanctuaryFlyingStones } from '../../sanctuary/index.js';
import type { ActiveStoneFillState } from '../hooks/useStoneFillPhase.js';
import styles from './SanctuaryStoneFillOverlay.module.scss';

export interface SanctuaryStoneFillOverlayProps {
  readonly stoneFillState: ActiveStoneFillState | null;
  readonly reserveNotice: number | null;
  readonly onStonesLaunch?: () => void;
  readonly onStoneLand?: (index: number) => void;
  readonly onStonesComplete?: () => void;
}

export function SanctuaryStoneFillOverlay(props: SanctuaryStoneFillOverlayProps): ReactNode {
  const { stoneFillState, reserveNotice, onStonesLaunch, onStoneLand, onStonesComplete } = props;
  const { t } = useTranslation();

  return (
    <>
      {stoneFillState ? <Box aria-hidden="true" className={styles.backdrop} /> : null}
      {stoneFillState?.stage === 'stones' ? (
        <SanctuaryFlyingStones
          chapterId={stoneFillState.payload.chapterId}
          count={stoneFillState.payload.stonesGained}
          fromLevelNumber={stoneFillState.fromLevelNumber}
          onLaunch={onStonesLaunch}
          onStoneLand={onStoneLand}
          onComplete={onStonesComplete}
        />
      ) : null}
      {stoneFillState?.stage === 'gauge' && stoneFillState.payload.tierCost > 0 ? (
        <Box data-testid="stone-fill-toast" role="status" className={styles.pillToast}>
          <CornerstoneIcon size={18} />
          <span>
            {t('sanctuary.stoneFillToast', {
              count: stoneFillState.payload.stonesGained,
              current: stoneFillState.payload.toStones,
              cost: stoneFillState.payload.tierCost,
            })}
          </span>
        </Box>
      ) : null}
      {reserveNotice && reserveNotice > 0 ? (
        <Box data-testid="sanctuary-reserve-toast" role="status" className={styles.pillToast}>
          <CornerstoneIcon size={18} />
          <span>{t('sanctuary.reserveToast', { count: reserveNotice })}</span>
        </Box>
      ) : null}
    </>
  );
}
