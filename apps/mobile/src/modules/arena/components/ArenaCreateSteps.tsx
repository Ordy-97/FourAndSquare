import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import {
  ARENA_STAKE_TIERS,
  canAffordArenaTier,
  toLegacyGridSize,
  type ArenaStakeTierId,
} from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import { isFeatureEnabled } from '../../../shared/config/index.js';
import type { ArenaCreateRoomInput } from '../model/index.js';
import { STAKE_TIER_BUTTON_TONE, tactileCtaSx } from './arenaButtonSx.js';
import { RulesSummaryStrip, StepHeading } from './ArenaCreateStepHeader.js';
import type { CreateStepSharedProps } from './ArenaCreateConfigStep.js';
import { StakeTierSelector } from './StakeTierSelector.js';
import styles from './ArenaStyles.module.scss';

export { CreateConfigStep } from './ArenaCreateConfigStep.js';

function StakeAlerts(p: {
  readonly allowed: boolean;
  readonly reason?: string;
  readonly stake: number;
  readonly minXp: number;
  readonly errorCode: string | null;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      {!p.allowed && (
        <Alert severity="warning" data-testid="arena-afford-warning">
          {p.reason === 'insufficient_xp'
            ? t('arena.tierLockedXp', { xp: p.minXp })
            : t('arena.insufficientCoins', { stake: p.stake })}
        </Alert>
      )}
      {p.errorCode && (
        <Alert severity="error">
          {t(`arena.errors.${p.errorCode}`, { defaultValue: t('arena.errors.GENERIC') })}
        </Alert>
      )}
    </>
  );
}

function StakeLaunchButton(p: {
  readonly stakeTier: ArenaStakeTierId;
  readonly stake: number;
  readonly disabled: boolean;
  readonly onLaunch: () => void;
}): ReactNode {
  const { t } = useTranslation();
  const label =
    p.stake > 0 ? t('arena.createRoomWithStake', { stake: p.stake }) : t('arena.createRoomButton');
  const sx = tactileCtaSx(STAKE_TIER_BUTTON_TONE[p.stakeTier]);
  return (
    <Button
      variant="contained"
      size="large"
      fullWidth
      disabled={p.disabled}
      startIcon={<PlayArrowIcon />}
      data-testid="arena-create-room-btn"
      data-tier={p.stakeTier}
      onClick={p.onLaunch}
      sx={sx}
    >
      {label}
    </Button>
  );
}

export interface CreateStakeStepProps extends CreateStepSharedProps {
  readonly coins: number;
  readonly xp: number;
  readonly busy: boolean;
  readonly isOnline: boolean;
  readonly errorCode: string | null;
  readonly stakeTier: ArenaStakeTierId;
  readonly onSelectTier: (id: ArenaStakeTierId) => void;
  readonly onBack: () => void;
  readonly onCreate: (input: ArenaCreateRoomInput) => Promise<void>;
}

function buildStakeInput(p: CreateStakeStepProps): ArenaCreateRoomInput {
  const terrainPart =
    isFeatureEnabled('onlineTerrains') && p.terrain
      ? {
          gridSize: toLegacyGridSize(p.terrain.gridRows, p.terrain.gridCols),
          terrainId: p.terrain.terrainId,
          gridRows: p.terrain.gridRows,
          gridCols: p.terrain.gridCols,
          squareSizes: p.terrain.squareSizes,
        }
      : { gridSize: p.gridSize };
  return {
    stakeTier: p.stakeTier,
    ...terrainPart,
    turnSeconds: p.turnSeconds,
    targetScore: p.targetScore,
  };
}

export function CreateStakeStep(p: CreateStakeStepProps): ReactNode {
  const { t } = useTranslation();
  const tier = ARENA_STAKE_TIERS[p.stakeTier];
  const afford = canAffordArenaTier(p.stakeTier, p.coins, p.xp);
  const rules = {
    gridSize: p.gridSize,
    terrain: p.terrain,
    turnSeconds: p.turnSeconds,
    targetScore: p.targetScore,
  };
  return (
    <Box
      key="stake"
      className={styles.stepSlideIn}
      sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}
    >
      <RulesSummaryStrip {...rules} onBack={p.onBack} />
      <StepHeading title={t('arena.stepStakeHeading')} />
      <StakeTierSelector
        stakeTier={p.stakeTier}
        coins={p.coins}
        xp={p.xp}
        onSelect={p.onSelectTier}
      />
      <StakeAlerts
        allowed={afford.allowed}
        reason={afford.reason}
        stake={tier.stake}
        minXp={tier.minXp}
        errorCode={p.errorCode}
      />
      <StakeLaunchButton
        stakeTier={p.stakeTier}
        stake={tier.stake}
        disabled={p.busy || !p.isOnline || !afford.allowed}
        onLaunch={() => void p.onCreate(buildStakeInput(p))}
      />
    </Box>
  );
}
