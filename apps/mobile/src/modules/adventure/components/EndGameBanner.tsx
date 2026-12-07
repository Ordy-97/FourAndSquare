import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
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
}

const BANNER_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 1,
  px: 1.75,
  py: 0.75,
  mt: 0.75,
  mx: 'auto',
  borderRadius: '14px',
  border: '1.5px solid',
  animation: 'fasFadeIn 180ms ease-out',
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
} as const;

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
      {props.isVictory ? (
        <CheckCircleOutlineIcon fontSize="small" color="success" />
      ) : (
        <ErrorOutlineIcon fontSize="small" color="error" />
      )}
      <Typography
        variant="body2"
        data-testid="end-game-banner-reason"
        sx={{ fontWeight: 800, color: `${tone}.main`, minWidth: 0 }}
      >
        {label}
      </Typography>
    </Box>
  );
}
