import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import type { GameState } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import type { AdventureLevel } from '../model/types.js';
import type { AdventureDefeatReason } from '../services/applyLevelResultTypes.js';
import { resolveEndBannerReason } from '../services/resolveEndBannerReason.js';

export interface EndGameBannerProps {
  readonly isVictory: boolean;
  readonly defeatReason?: AdventureDefeatReason;
  readonly gameState: GameState;
  readonly level: AdventureLevel;
  readonly onContinue: () => void;
}

const BANNER_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 1.25,
  px: 1.5,
  py: 1,
  mt: 0.75,
  borderRadius: '14px',
  border: '1.5px solid',
  animation: 'fasFadeIn 180ms ease-out',
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
} as const;

const BTN_SX = {
  minHeight: 44,
  borderRadius: '12px',
  fontWeight: 900,
  textTransform: 'none',
  px: 2,
  flexShrink: 0,
} as const;

function BannerReason({
  isVictory,
  label,
}: {
  readonly isVictory: boolean;
  readonly label: string;
}): ReactNode {
  const color = isVictory ? 'success.main' : 'error.main';
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
      {isVictory ? <CheckCircleOutlineIcon color="success" /> : <ErrorOutlineIcon color="error" />}
      <Typography
        variant="body2"
        data-testid="end-game-banner-reason"
        sx={{ fontWeight: 800, color, minWidth: 0 }}
      >
        {label}
      </Typography>
    </Box>
  );
}

export function EndGameBanner(props: EndGameBannerProps): ReactNode {
  const { t } = useTranslation();
  const msg = resolveEndBannerReason(props);
  const label = msg.params ? t(msg.key, msg.params) : t(msg.key);
  const tone = props.isVictory ? 'success' : 'error';

  return (
    <Box
      role="status"
      data-testid="end-game-banner"
      data-outcome={props.isVictory ? 'victory' : 'defeat'}
      sx={{ ...BANNER_SX, borderColor: `${tone}.main`, bgcolor: 'background.paper' }}
    >
      <BannerReason isVictory={props.isVictory} label={label} />
      <Button
        variant="contained"
        color={tone}
        endIcon={<ArrowForwardIcon />}
        data-testid="end-game-continue-btn"
        onClick={props.onContinue}
        sx={BTN_SX}
      >
        {t('adventure.play.endBanner.continueButton')}
      </Button>
    </Box>
  );
}
