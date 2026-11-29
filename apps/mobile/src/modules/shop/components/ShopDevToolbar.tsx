import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import { useTranslation } from 'react-i18next';
import { useEconomyStore } from '../../economy/index.js';

const TOOLBAR_SX = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 0.75,
  px: 1.5,
  py: 0.75,
  bgcolor: 'background.paper',
  borderBottom: '1px dashed',
  borderColor: 'warning.main',
} as const;

function addCoins(delta: number): void {
  useEconomyStore.setState((s) => ({ coins: Math.max(0, s.coins + delta) }));
}

function setCoinsExact(coins: number): void {
  useEconomyStore.setState({ coins });
}

function setLivesForTest(lives: number): void {
  const lastLifeLostTimestamp = lives < 5 ? Date.now() : null;
  useEconomyStore.setState({ lives, lastLifeLostTimestamp });
}

function DevToolbarButtons(): ReactNode {
  return (
    <>
      <Button
        size="small"
        variant="outlined"
        onClick={() => addCoins(250)}
        data-testid="dev-shop-add-coins"
      >
        +250
      </Button>
      <Button
        size="small"
        variant="outlined"
        onClick={() => setCoinsExact(35)}
        data-testid="dev-shop-low-coins"
      >
        35
      </Button>
      <Button
        size="small"
        variant="outlined"
        color="secondary"
        onClick={() => setLivesForTest(2)}
        data-testid="dev-shop-lives-2"
      >
        2/5 ♥
      </Button>
      <Button
        size="small"
        variant="outlined"
        color="secondary"
        onClick={() => setLivesForTest(5)}
        data-testid="dev-shop-lives-5"
      >
        5/5 ♥
      </Button>
    </>
  );
}

export function ShopDevToolbar(): ReactNode {
  const { t } = useTranslation();
  if (!import.meta.env.DEV) return null;

  return (
    <Box data-testid="shop-dev-toolbar" sx={TOOLBAR_SX}>
      <Chip
        label={t('shop.devToolbarLabel')}
        size="small"
        color="warning"
        sx={{ fontWeight: 800, fontSize: '0.68rem' }}
      />
      <DevToolbarButtons />
    </Box>
  );
}
