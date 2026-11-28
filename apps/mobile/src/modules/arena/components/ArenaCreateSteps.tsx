import type { ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import {
  ARENA_STAKE_TIERS,
  canAffordArenaTier,
  type ArenaStakeTierId,
} from '@fourandsquare/game-core';
import { useTranslation } from 'react-i18next';
import type { ArenaCreateRoomInput } from '../model/index.js';
import { tactileCtaSx } from './arenaButtonSx.js';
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

export function CreateStakeStep(p: CreateStakeStepProps): ReactNode {
  const { t } = useTranslation();
  const tier = ARENA_STAKE_TIERS[p.stakeTier];
  const afford = canAffordArenaTier(p.stakeTier, p.coins, p.xp);
  const label =
    tier.stake > 0
      ? t('arena.createRoomWithStake', { stake: tier.stake })
      : t('arena.createRoomButton');
  const launch = () =>
    void p.onCreate({
      stakeTier: p.stakeTier,
      gridSize: p.gridSize,
      turnSeconds: p.turnSeconds,
      targetScore: p.targetScore,
    });
  const btnProps = {
    variant: 'contained' as const,
    size: 'large' as const,
    fullWidth: true,
    disabled: p.busy || !p.isOnline || !afford.allowed,
    startIcon: <PlayArrowIcon />,
    'data-testid': 'arena-create-room-btn',
    onClick: launch,
    sx: tactileCtaSx(tier.stake > 0 ? 'gold' : 'primary'),
  };
  return (
    <Box
      key="stake"
      className={styles.stepSlideIn}
      sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}
    >
      <RulesSummaryStrip
        gridSize={p.gridSize}
        turnSeconds={p.turnSeconds}
        targetScore={p.targetScore}
        onBack={p.onBack}
      />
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
      <Button {...btnProps}>{label}</Button>
    </Box>
  );
}
