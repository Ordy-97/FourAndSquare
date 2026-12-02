import { useEffect, useRef, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { useTranslation } from 'react-i18next';
import { GameModal } from '@fourandsquare/ui';
import type { AdventureDefeatReason } from '../../services/applyLevelResultTypes.js';
import { DefeatModalHeader } from './DefeatModalHeader.js';
import { DefeatModalActions } from './DefeatModalActions.js';
import { analyticsService } from '../../../../services/analyticsService.js';

export interface DefeatModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onRetry: () => void;
  readonly onBackToMap?: () => void;
  readonly onContinue?: () => void;
  readonly onSkip?: () => void;
  readonly levelId?: string;
  readonly reason?: AdventureDefeatReason;
  readonly defeatReason?: AdventureDefeatReason;
  readonly showLifeLoss?: boolean;
  readonly consumesLife?: boolean;
  readonly isTutorial?: boolean;
  readonly 'data-testid'?: string;
  readonly closeTestId?: string;
  readonly retryTestId?: string;
  readonly backToMapTestId?: string;
  readonly isShopUnlocked?: boolean;
  readonly onOpenShop?: () => void;
  readonly feedbackSlot?: ReactNode;
}

function DefeatReasonContent({
  reason,
  showLifeLoss,
}: {
  readonly reason?: AdventureDefeatReason;
  readonly showLifeLoss: boolean;
}): ReactNode {
  const { t } = useTranslation();
  const effectiveReason = reason ?? 'opponentWon';
  return (
    <Box sx={{ textAlign: 'center', mb: 2 }}>
      <Typography
        variant="body2"
        data-testid="defeat-modal-reason"
        noWrap
        sx={{ color: 'text.secondary', maxWidth: '100%', overflow: 'hidden' }}
      >
        {t(`adventure.result.reasons.${effectiveReason}`)}
      </Typography>
      {showLifeLoss ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
          <Chip
            icon={<FavoriteIcon />}
            label={t('adventure.result.lifeLost', '-1 vie')}
            color="error"
            variant="outlined"
            size="small"
            sx={{ fontWeight: 700 }}
          />
        </Box>
      ) : null}
    </Box>
  );
}

function useTrackDefeat(open: boolean, levelId?: string, reason?: string): void {
  const trackedRef = useRef<string | null>(null);

  useEffect(() => {
    if (open && levelId && trackedRef.current !== levelId) {
      trackedRef.current = levelId;
      analyticsService.track({
        eventName: 'level_failed',
        properties: { levelId, reason },
      });
    } else if (!open) {
      trackedRef.current = null;
    }
  }, [open, levelId, reason]);
}

export function DefeatModal(props: DefeatModalProps): ReactNode {
  const showLife = props.showLifeLoss ?? Boolean(props.consumesLife && !props.isTutorial);
  const effectiveReason = props.defeatReason ?? props.reason;
  const handleBackToMap = props.onBackToMap ?? props.onContinue ?? props.onClose;
  const handleModalClose = (_?: object, reason?: 'backdropClick' | 'escapeKeyDown') => {
    if (reason === 'backdropClick') {
      props.onSkip?.();
      return;
    }
    props.onClose();
  };

  useTrackDefeat(props.open, props.levelId, effectiveReason);

  return (
    <GameModal
      open={props.open}
      onClose={handleModalClose}
      variant="defeat"
      paperSx={{ position: 'relative' }}
      aria-labelledby="defeat-modal-title"
      data-testid={props['data-testid'] ?? 'result-dialog'}
      onClick={props.onSkip}
    >
      <DefeatModalHeader onClose={props.onClose} closeTestId={props.closeTestId} />
      <DefeatReasonContent reason={effectiveReason} showLifeLoss={showLife} />
      {props.feedbackSlot ?? null}
      <DefeatModalActions
        onRetry={props.onRetry}
        onBackToMap={handleBackToMap}
        retryTestId={props.retryTestId}
        backToMapTestId={props.backToMapTestId}
        isShopUnlocked={props.isShopUnlocked}
        onOpenShop={props.onOpenShop}
      />
    </GameModal>
  );
}
