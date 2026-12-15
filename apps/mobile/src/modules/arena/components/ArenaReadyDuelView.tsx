import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FlashOnIcon from '@mui/icons-material/FlashOn';
import type { ArenaStakeTierId, PlayerId } from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import type { ArenaRoom } from '../model/index.js';
import { STAKE_TIER_BUTTON_TONE, tactileCtaSx } from './arenaButtonSx.js';
import { isArenaRoomClientSupported } from './arenaTerrainDisplay.js';
import { buildOrderedFighters, DuelFighterCard, DuelRulesHeader } from './ArenaReadyDuelParts.js';
import duelStyles from './ArenaDuelStyles.module.scss';

export interface ArenaReadyDuelViewProps {
  readonly room: ArenaRoom;
  readonly myRole: PlayerId | null;
  readonly isOnline: boolean;
  readonly onReady: () => Promise<void>;
}

function ReadyCtaButton(p: {
  readonly stakeTier: ArenaStakeTierId;
  readonly disabled: boolean;
  readonly iAmReady: boolean;
  readonly onClick: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Button
      variant="contained"
      size="large"
      fullWidth
      disabled={p.disabled}
      startIcon={<FlashOnIcon />}
      data-testid="arena-ready-btn"
      onClick={p.onClick}
      sx={tactileCtaSx(STAKE_TIER_BUTTON_TONE[p.stakeTier], 52)}
    >
      {t(p.iAmReady ? 'arena.readyWaitingOpponent' : 'arena.readyButton')}
    </Button>
  );
}

export function ArenaReadyDuelView({
  room,
  myRole,
  isOnline,
  onReady,
}: ArenaReadyDuelViewProps): ReactNode {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [leftFighter, rightFighter] = buildOrderedFighters(room, myRole);
  const iAmReady = myRole === 'player1' ? room.readyHost : myRole === 'player2' && room.readyGuest;
  const supported = isArenaRoomClientSupported(room.minAppVersion);
  const handleClick = () => {
    setBusy(true);
    void onReady().finally(() => setBusy(false));
  };

  return (
    <Box
      data-testid="arena-ready-duel-view"
      sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', p: 1 }}
    >
      <Box className={duelStyles.duelStage}>
        <DuelRulesHeader room={room} />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <DuelFighterCard fighter={leftFighter} side="left" />
          <Box className={duelStyles.duelVsClash}>{t('arena.vsLabel')}</Box>
          <DuelFighterCard fighter={rightFighter} side="right" />
        </Box>
        <ReadyCtaButton
          stakeTier={room.stakeTier}
          disabled={iAmReady || !isOnline || busy || !supported}
          iAmReady={iAmReady}
          onClick={handleClick}
        />
      </Box>
    </Box>
  );
}
