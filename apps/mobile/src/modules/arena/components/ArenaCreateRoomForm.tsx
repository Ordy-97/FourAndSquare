import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import {
  ARENA_DEFAULT_GRID_SIZE,
  ARENA_DEFAULT_TARGET_SCORE,
  ARENA_DEFAULT_TURN_SECONDS,
  type ArenaStakeTierId,
} from '@fourandsquare/game-core';
import type { ArenaCreateRoomInput } from '../model/index.js';
import { CreateStepBar, type CreateStep } from './ArenaCreateStepHeader.js';
import { CreateConfigStep, CreateStakeStep } from './ArenaCreateSteps.js';
import { FriendlyCreateStep } from './FriendlyCreateStep.js';
import type { OnlineMode } from './OnlineModeTabs.js';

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
    readonly turnSeconds: 10 | 15 | 20;
    readonly targetScore: 0 | 3 | 5 | 10;
  };
  readonly step: CreateStep;
  readonly stakeTier: ArenaStakeTierId;
  readonly onStep: (s: CreateStep) => void;
  readonly onSelectTier: (t: ArenaStakeTierId) => void;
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
  const [step, setStep] = useState<CreateStep>('config');
  const [stakeTier, setStakeTier] = useState<ArenaStakeTierId>('discovery');
  const [gridSize, setGridSize] = useState<5 | 6 | 8>(ARENA_DEFAULT_GRID_SIZE);
  const [turnSeconds, setTurnSeconds] = useState<10 | 15 | 20>(ARENA_DEFAULT_TURN_SECONDS);
  const [targetScore, setTargetScore] = useState<0 | 3 | 5 | 10>(ARENA_DEFAULT_TARGET_SCORE);
  const rules = { gridSize, turnSeconds, targetScore };

  if (mode === 'friendly') {
    return (
      <FriendlyCreateStep
        {...rules}
        busy={props.busy}
        isOnline={props.isOnline}
        errorCode={props.errorCode}
        onGridChange={setGridSize}
        onTimerChange={setTurnSeconds}
        onTargetChange={setTargetScore}
        onCreate={() => void props.onCreate({ stakeTier: 'friendly', ...rules })}
      />
    );
  }
  return (
    <ArenaCreateFlow
      props={props}
      rules={rules}
      step={step}
      stakeTier={stakeTier}
      onStep={setStep}
      onSelectTier={setStakeTier}
      onGrid={setGridSize}
      onTimer={setTurnSeconds}
      onTarget={setTargetScore}
    />
  );
}
