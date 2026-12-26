import { useEffect, useRef, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { useTranslation } from 'react-i18next';
import { GameModal } from '@fourandsquare/ui';
import type { OnboardingAttemptMetrics } from '../../hooks/useOnboardingMetrics.js';
import type { AdventureDefeatReason } from '../../services/applyLevelResultTypes.js';
import { DefeatModalHeader } from './DefeatModalHeader.js';
import { DefeatModalActions } from './DefeatModalActions.js';
import { DefeatLifeRefundSlot } from './DefeatLifeRefundSlot.js';
import { analyticsService } from '../../../../services/analyticsService.js';

export interface DefeatModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onRetry: () => void;
  readonly onBackToMap?: () => void;
  readonly onContinue?: () => void;
  readonly onSkip?: () => void;
  readonly levelId?: string;
  readonly resultId?: string;
  readonly lifeLost?: boolean;
  readonly onboardingMetrics?: OnboardingAttemptMetrics;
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
        sx={{ color: 'text.secondary', maxWidth: '100%', textWrap: 'balance' }}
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

function useTrackDefeat(params: {
  readonly open: boolean;
  readonly levelId?: string;
  readonly reason?: string;
  readonly onboardingMetrics?: OnboardingAttemptMetrics;
}): void {
  const { open, levelId, reason, onboardingMetrics } = params;
  const trackedRef = useRef<string | null>(null);

  useEffect(() => {
    if (open && levelId && trackedRef.current !== levelId) {
      trackedRef.current = levelId;
      analyticsService.track({
        eventName: 'level_failed',
        properties: onboardingMetrics
          ? { levelId, reason, ...onboardingMetrics }
          : { levelId, reason },
      });
    } else if (!open) {
      trackedRef.current = null;
    }
  }, [open, levelId, reason, onboardingMetrics]);
}

function buildModalCloseHandler(props: DefeatModalProps) {
  return (_?: object, reason?: 'backdropClick' | 'escapeKeyDown') => {
    if (reason === 'backdropClick') props.onSkip?.();
    else props.onClose();
  };
}

export function DefeatModal(props: DefeatModalProps): ReactNode {
  const showLife = props.showLifeLoss ?? Boolean(props.consumesLife && !props.isTutorial);
  const effectiveReason = props.defeatReason ?? props.reason;
  const handleBackToMap = props.onBackToMap ?? props.onContinue ?? props.onClose;

  useTrackDefeat({
    open: props.open,
    levelId: props.levelId,
    reason: effectiveReason,
    onboardingMetrics: props.onboardingMetrics,
  });

  return (
    <GameModal
      open={props.open}
      onClose={buildModalCloseHandler(props)}
      variant="defeat"
      paperSx={{ position: 'relative' }}
      aria-labelledby="defeat-modal-title"
      data-testid={props['data-testid'] ?? 'result-dialog'}
      onClick={props.onSkip}
    >
      <DefeatModalHeader onClose={props.onClose} closeTestId={props.closeTestId} />
      <DefeatReasonContent reason={effectiveReason} showLifeLoss={showLife} />
      <DefeatLifeRefundSlot
        levelId={props.levelId}
        resultId={props.resultId}
        lifeLost={props.lifeLost}
      />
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
