import { useState, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import {
  ARENA_DEFAULT_GRID_SIZE,
  ARENA_DEFAULT_TARGET_SCORE,
  ARENA_DEFAULT_TURN_SECONDS,
  ARENA_STAKE_TIERS,
  canAffordArenaTier,
  type ArenaStakeTierId,
} from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import type { ArenaCreateRoomInput } from '../model/index.js';
import { RoomOptionsToggles } from './RoomOptionsToggles.js';
import { StakeTierSelector } from './StakeTierSelector.js';

export interface ArenaCreateRoomFormProps {
  readonly coins: number;
  readonly xp: number;
  readonly busy: boolean;
  readonly isOnline: boolean;
  readonly errorCode: string | null;
  readonly onCreate: (input: ArenaCreateRoomInput) => Promise<void>;
}

function CreateFormAlerts({
  allowed,
  reason,
  stake,
  minXp,
  errorCode,
}: {
  readonly allowed: boolean;
  readonly reason?: string;
  readonly stake: number;
  readonly minXp: number;
  readonly errorCode: string | null;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      {!allowed && (
        <Alert severity="warning" data-testid="arena-afford-warning">
          {reason === 'insufficient_xp'
            ? t('arena.tierLockedXp', { xp: minXp })
            : t('arena.insufficientCoins', { stake })}
        </Alert>
      )}
      {errorCode && (
        <Alert severity="error">
          {t(`arena.errors.${errorCode}`, { defaultValue: t('arena.errors.GENERIC') })}
        </Alert>
      )}
    </>
  );
}

export function ArenaCreateRoomForm({
  coins,
  xp,
  busy,
  isOnline,
  errorCode,
  onCreate,
}: ArenaCreateRoomFormProps): ReactNode {
  const { t } = useTranslation();
  const [stakeTier, setStakeTier] = useState<ArenaStakeTierId>('discovery');
  const [gridSize, setGridSize] = useState<5 | 6 | 8>(ARENA_DEFAULT_GRID_SIZE);
  const [turnSeconds, setTurnSeconds] = useState<10 | 15 | 20>(ARENA_DEFAULT_TURN_SECONDS);
  const [targetScore, setTargetScore] = useState<0 | 3 | 5 | 10>(ARENA_DEFAULT_TARGET_SCORE);
  const selectedTier = ARENA_STAKE_TIERS[stakeTier];
  const afford = canAffordArenaTier(stakeTier, coins, xp);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <StakeTierSelector stakeTier={stakeTier} coins={coins} xp={xp} onSelect={setStakeTier} />
      <CreateFormAlerts
        allowed={afford.allowed}
        reason={afford.reason}
        stake={selectedTier.stake}
        minXp={selectedTier.minXp}
        errorCode={errorCode}
      />
      <RoomOptionsToggles
        gridSize={gridSize}
        turnSeconds={turnSeconds}
        targetScore={targetScore}
        onGridChange={setGridSize}
        onTimerChange={setTurnSeconds}
        onTargetChange={setTargetScore}
      />
      <Button
        variant="contained"
        size="large"
        fullWidth
        disabled={busy || !isOnline || !afford.allowed}
        startIcon={<PlayArrowIcon />}
        data-testid="arena-create-room-btn"
        onClick={() => void onCreate({ stakeTier, gridSize, turnSeconds, targetScore })}
        sx={{ minHeight: 48 }}
      >
        {selectedTier.stake > 0
          ? t('arena.createRoomWithStake', { stake: selectedTier.stake })
          : t('arena.createRoomButton')}
      </Button>
    </Box>
  );
}
