import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import type { ArenaStakeTierId } from '@fourandsquare/game-core';
import type { TerrainSelectionValue } from '../../../shared/ui/index.js';
import type { ArenaCreateRoomInput } from '../model/index.js';
import { CreateStepBar, type CreateStep } from './ArenaCreateStepHeader.js';
import { CreateConfigStep, CreateStakeStep } from './ArenaCreateSteps.js';
import { FriendlyCreateStep } from './FriendlyCreateStep.js';
import type { OnlineMode } from './OnlineModeTabs.js';
import { buildFriendlyInput, useArenaFormState } from './useArenaFormState.js';

export interface ArenaCreateRoomFormProps {
  readonly mode?: OnlineMode;
  readonly coins: number;
  readonly xp: number;
  readonly busy: boolean;
  readonly isOnline: boolean;
  readonly errorCode: string | null;
  readonly onCreate: (input: ArenaCreateRoomInput) => Promise<void>;
}

interface ArenaCreateFlowProps {
  readonly props: ArenaCreateRoomFormProps;
  readonly rules: {
    readonly gridSize: 5 | 6 | 8;
    readonly terrain?: TerrainSelectionValue;
    readonly turnSeconds: 10 | 15 | 20;
    readonly targetScore: 0 | 3 | 5 | 10;
  };
  readonly step: CreateStep;
  readonly stakeTier: ArenaStakeTierId;
  readonly onStep: (s: CreateStep) => void;
  readonly onSelectTier: (t: ArenaStakeTierId) => void;
  readonly onTerrain: (next: TerrainSelectionValue) => void;
  readonly onGrid: (v: 5 | 6 | 8) => void;
  readonly onTimer: (v: 10 | 15 | 20) => void;
  readonly onTarget: (v: 0 | 3 | 5 | 10) => void;
}

function ArenaCreateFlow(p: ArenaCreateFlowProps): ReactNode {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
      <CreateStepBar step={p.step} onStepChange={p.onStep} />
      {p.step === 'config' ? (
        <CreateConfigStep
          {...p.rules}
          onTerrainChange={p.onTerrain}
          onGridChange={p.onGrid}
          onTimerChange={p.onTimer}
          onTargetChange={p.onTarget}
          onNext={() => p.onStep('stake')}
        />
      ) : (
        <CreateStakeStep
          {...p.props}
          {...p.rules}
          stakeTier={p.stakeTier}
          onSelectTier={p.onSelectTier}
          onBack={() => p.onStep('config')}
        />
      )}
    </Box>
  );
}

export function ArenaCreateRoomForm(props: ArenaCreateRoomFormProps): ReactNode {
  const mode = props.mode ?? 'arena';
  const s = useArenaFormState(mode);
  const rules = {
    gridSize: s.gridSize,
    terrain: s.useTerrains ? s.effectiveTerrain : undefined,
    turnSeconds: s.turnSeconds,
    targetScore: s.targetScore,
  };
  if (mode === 'friendly') {
    const onCreateFriendly = () =>
      void props.onCreate(buildFriendlyInput({ ...s, terrain: s.effectiveTerrain }));
    return (
      <FriendlyCreateStep
        {...rules}
        {...props}
        onTerrainChange={s.setTerrain}
        onGridChange={s.setGridSize}
        onTimerChange={s.setTurnSeconds}
        onTargetChange={s.setTargetScore}
        onCreate={onCreateFriendly}
      />
    );
  }
  return (
    <ArenaCreateFlow
      props={props}
      rules={rules}
      step={s.step}
      stakeTier={s.stakeTier}
      onStep={s.setStep}
      onSelectTier={s.setStakeTier}
      onTerrain={s.setTerrain}
      onGrid={s.setGridSize}
      onTimer={s.setTurnSeconds}
      onTarget={s.setTargetScore}
    />
  );
}
