import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { useEconomy, useLives } from '../hooks/index.js';
import { useEconomyStore } from '../store/index.js';
import {
  CoinsIndicator,
  LivesIndicator,
  StarsIndicator,
  XpIndicator,
} from './EconomyIndicators.js';

export interface EconomyBarProps {
  readonly overrideCoins?: number;
  readonly overrideStars?: number;
  readonly onCoinsClick?: () => void;
  readonly onXpClick?: () => void;
  readonly xpFrameColor?: string | null;
  readonly xpFrameIconUrl?: string | null;
}

const BAR_ROW_SX = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flex: 1,
  minWidth: 0,
  gap: { xs: 0.25, sm: 0.75 },
} as const;

const RIGHT_PILLS_SX = {
  display: 'flex',
  alignItems: 'center',
  gap: { xs: 0.25, sm: 0.75 },
  flexShrink: 0,
} as const;

export function EconomyBar(props: EconomyBarProps = {}): ReactNode {
  const { xp, coins, totalStars } = useEconomy();
  const { lives, maxLives, formattedCountdown } = useLives();
  const overrides = useEconomyStore((s) => s.displayOverrides);
  const displayCoins = props.overrideCoins ?? overrides?.coins ?? coins;
  const displayStars = props.overrideStars ?? overrides?.stars ?? totalStars;

  return (
    <Box sx={BAR_ROW_SX}>
      <XpIndicator
        xp={xp}
        onClick={props.onXpClick}
        frameColor={props.xpFrameColor}
        frameIconUrl={props.xpFrameIconUrl}
      />
      <Box sx={RIGHT_PILLS_SX}>
        <LivesIndicator lives={lives} maxLives={maxLives} countdown={formattedCountdown} />
        <StarsIndicator stars={displayStars} />
        <CoinsIndicator coins={displayCoins} onClick={props.onCoinsClick} />
      </Box>
    </Box>
  );
}
