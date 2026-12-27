import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import OndemandVideoOutlinedIcon from '@mui/icons-material/OndemandVideoOutlined';
import { useTranslation } from 'react-i18next';
import type { SxProps, Theme } from '@mui/material/styles';
import type { VictoryRewardContext } from '../../economy/index.js';
import type { RewardedAdOutcome, RewardedButtonKind } from '../services/rewardedAdService.js';
import { useRewardedAdButton } from './useRewardedAdButton.js';
import styles from './RewardedAdButton.module.scss';

export interface RewardedAdButtonProps {
  readonly kind: RewardedButtonKind;
  readonly placement?: string;
  readonly levelId?: string;
  readonly resultId?: string;
  readonly victoryContext?: VictoryRewardContext;
  readonly chapterNumber?: number;
  readonly onRewarded?: (outcome: RewardedAdOutcome, rect: DOMRect | null) => void;
  readonly disabled?: boolean;
  readonly fullWidth?: boolean;
  readonly borderRadius?: string | number;
  readonly variant?: 'outlined' | 'text';
  readonly sx?: SxProps<Theme>;
  readonly 'data-testid'?: string;
}

function resolveLabelKey(
  kind: RewardedButtonKind,
  state: 'ready' | 'loading' | 'unavailable' | 'dailyCap',
): string {
  if (state === 'dailyCap') return 'ads.rewarded.dailyLimit';
  if (state === 'unavailable') return 'ads.rewarded.unavailable';
  if (state === 'loading') return 'ads.rewarded.loading';
  return `ads.rewarded.labels.${kind}`;
}

function buildButtonSx(borderRadius?: string | number) {
  return {
    minHeight: 48,
    borderRadius: borderRadius ?? '50px',
    fontWeight: 700,
    textTransform: 'none',
  } as const;
}

export function RewardedAdButton(props: RewardedAdButtonProps): ReactNode {
  const { t } = useTranslation();
  const { buttonState, dismissedMessage, isBusy, handleClick } = useRewardedAdButton(props);
  if (buttonState === 'hidden') return null;

  const isDisabled = Boolean(props.disabled) || buttonState !== 'ready' || isBusy;
  const startIcon =
    buttonState === 'loading' ? (
      <CircularProgress size={18} color="inherit" />
    ) : (
      <OndemandVideoOutlinedIcon />
    );

  return (
    <Box sx={props.sx}>
      <Button
        variant={props.variant ?? 'outlined'}
        color="primary"
        fullWidth={props.fullWidth}
        disabled={isDisabled}
        startIcon={startIcon}
        onClick={handleClick}
        data-testid={props['data-testid'] ?? `rewarded-ad-button-${props.kind}`}
        data-ad-state={buttonState}
        sx={buildButtonSx(props.borderRadius)}
      >
        {t(resolveLabelKey(props.kind, buttonState))}
      </Button>
      {dismissedMessage ? (
        <Typography
          variant="caption"
          role="status"
          data-testid="rewarded-ad-dismissed-message"
          className={styles.dismissedHint}
        >
          {t('ads.rewarded.closedEarly')}
        </Typography>
      ) : null}
    </Box>
  );
}
