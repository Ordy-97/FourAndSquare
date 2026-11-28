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

export interface ArenaCreateRoomFormProps {
  readonly coins: number;
  readonly xp: number;
  readonly busy: boolean;
  readonly isOnline: boolean;
  readonly errorCode: string | null;
  readonly onCreate: (input: ArenaCreateRoomInput) => Promise<void>;
}

export function ArenaCreateRoomForm(props: ArenaCreateRoomFormProps): ReactNode {
  const [step, setStep] = useState<CreateStep>('config');
  const [stakeTier, setStakeTier] = useState<ArenaStakeTierId>('discovery');
  const [gridSize, setGridSize] = useState<5 | 6 | 8>(ARENA_DEFAULT_GRID_SIZE);
  const [turnSeconds, setTurnSeconds] = useState<10 | 15 | 20>(ARENA_DEFAULT_TURN_SECONDS);
  const [targetScore, setTargetScore] = useState<0 | 3 | 5 | 10>(ARENA_DEFAULT_TARGET_SCORE);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
      <CreateStepBar step={step} onStepChange={setStep} />
      {step === 'config' ? (
        <CreateConfigStep
          gridSize={gridSize}
          turnSeconds={turnSeconds}
          targetScore={targetScore}
          onGridChange={setGridSize}
          onTimerChange={setTurnSeconds}
          onTargetChange={setTargetScore}
          onNext={() => setStep('stake')}
        />
      ) : (
        <CreateStakeStep
          {...props}
          stakeTier={stakeTier}
          gridSize={gridSize}
          turnSeconds={turnSeconds}
          targetScore={targetScore}
          onSelectTier={setStakeTier}
          onBack={() => setStep('config')}
        />
      )}
    </Box>
  );
}
