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
}

export function EconomyBar({
  overrideCoins,
  overrideStars,
  onCoinsClick,
  onXpClick,
}: EconomyBarProps = {}): ReactNode {
  const { xp, coins, totalStars } = useEconomy();
  const { lives, maxLives, formattedCountdown } = useLives();
  const overrides = useEconomyStore((s) => s.displayOverrides);

  const displayCoins = overrideCoins ?? overrides?.coins ?? coins;
  const displayStars = overrideStars ?? overrides?.stars ?? totalStars;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flex: 1,
        minWidth: 0,
        gap: { xs: 0.25, sm: 0.75 },
      }}
    >
      <XpIndicator xp={xp} onClick={onXpClick} />
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: { xs: 0.25, sm: 0.75 },
          flexShrink: 0,
        }}
      >
        <LivesIndicator lives={lives} maxLives={maxLives} countdown={formattedCountdown} />
        <StarsIndicator stars={displayStars} />
        <CoinsIndicator coins={displayCoins} onClick={onCoinsClick} />
      </Box>
    </Box>
  );
}
