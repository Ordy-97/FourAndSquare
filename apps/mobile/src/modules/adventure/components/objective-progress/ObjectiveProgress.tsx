import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Chip from '@mui/material/Chip';
import { useTranslation } from 'react-i18next';
import type { GameState } from '@fourandsquare/game-core';
import type { AdventureLevel } from '../../model/types.js';
import { describeObjectiveShort } from '../../services/objectiveShort.js';
import { LevelModal } from '../LevelModal/index.js';
import { ConstraintGauges } from './ConstraintGauges.js';
import { OBJECTIVE_PROGRESS_REGISTRY } from './objectiveRegistry.js';
import { resolveObjectiveType } from './resolveObjectiveType.js';

export interface ObjectiveProgressProps {
  readonly level: AdventureLevel;
  readonly gameState: GameState;
  readonly isGameOver: boolean;
  readonly paused?: boolean;
  readonly addedSeconds?: number;
  readonly showHourglassBonus?: boolean;
  readonly endOutcome?: 'victory' | 'defeat' | null;
  readonly onTimeUp?: () => void;
  readonly onReviewRule?: () => void;
  readonly onDialogOpenChange?: (open: boolean) => void;
}

const BUTTON_SX = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  alignSelf: 'center',
  flexWrap: 'wrap',
  gap: 0.75,
  cursor: 'pointer',
  background: 'none',
  border: 'none',
  py: 0.25,
  px: 1,
  borderRadius: 1,
  color: 'text.primary',
  '&:hover': { bgcolor: 'action.hover' },
  '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' },
} as const;

function getSquaresCounts(config: AdventureLevel['config'], gameState: GameState) {
  const isCapture = config.objective?.type === 'capture' || config.capture !== undefined;
  const hasGold = !isCapture && (config.modifiers ?? []).some((m) => m.type === 'gold');
  const rawP1 = gameState.completedSquares.filter((s) => s.completedBy === 'player1').length;
  const rawP2 = gameState.completedSquares.filter((s) => s.completedBy === 'player2').length;
  const p1 = hasGold ? gameState.scores.player1 : rawP1;
  const p2 = hasGold ? gameState.scores.player2 : rawP2;
  const goldSlots = hasGold ? Math.min(p1, Math.max(0, p1 - rawP1) * 2) : 0;
  return { p1, p2, goldSlots };
}

function resolveOutcomeSx(outcome?: 'victory' | 'defeat' | null) {
  if (outcome === 'defeat') {
    return {
      color: 'error.main',
      border: '1px solid',
      borderColor: 'error.main',
      borderRadius: 2,
    };
  }
  if (outcome === 'victory') {
    return {
      color: 'success.main',
      border: '1px solid',
      borderColor: 'success.main',
      borderRadius: 2,
    };
  }
  return {};
}

function ObjectiveOutcomeBadge({
  outcome,
}: {
  readonly outcome?: 'victory' | 'defeat' | null;
}): ReactNode {
  if (outcome !== 'victory') return null;
  return (
    <Chip
      size="small"
      color="success"
      icon={<CheckCircleIcon />}
      label="✓"
      data-testid="objective-complete-badge"
      sx={{ height: 20, fontWeight: 900, '& .MuiChip-label': { px: 0.5 } }}
    />
  );
}

function ObjectiveReminderButton({
  props,
  onOpen,
}: {
  readonly props: ObjectiveProgressProps;
  readonly onOpen: () => void;
}): ReactNode {
  const { level, gameState, endOutcome } = props;
  const { t } = useTranslation();
  const objectiveType = resolveObjectiveType(level.config);
  const { p1, p2, goldSlots } = getSquaresCounts(level.config, gameState);
  const renderer = OBJECTIVE_PROGRESS_REGISTRY[objectiveType];
  return (
    <Box
      component="button"
      type="button"
      onClick={onOpen}
      data-testid="objective-reminder-line"
      data-objective-type={objectiveType}
      data-outcome={endOutcome ?? undefined}
      data-tour="step-1"
      aria-label={describeObjectiveShort(level.config).text}
      sx={{ ...BUTTON_SX, ...resolveOutcomeSx(endOutcome) }}
    >
      <InfoOutlinedIcon sx={{ fontSize: '0.9rem', color: 'inherit' }} />
      {renderer({ config: level.config, gameState, p1Squares: p1, p2Squares: p2, goldSlots, t })}
      <ObjectiveOutcomeBadge outcome={endOutcome} />
      <ConstraintGauges
        config={level.config}
        movesCount={gameState.movesCount}
        isGameOver={props.isGameOver}
        paused={props.paused}
        addedSeconds={props.addedSeconds}
        showHourglassBonus={props.showHourglassBonus}
        onTimeUp={props.onTimeUp}
      />
    </Box>
  );
}

export function ObjectiveProgress(props: ObjectiveProgressProps): ReactNode {
  const [dialogOpen, setDialogOpen] = useState(false);
  const setOpen = (next: boolean) => {
    setDialogOpen(next);
    props.onDialogOpenChange?.(next);
  };

  return (
    <>
      <ObjectiveReminderButton
        props={{ ...props, paused: Boolean(props.paused) || dialogOpen }}
        onOpen={() => setOpen(true)}
      />
      <LevelModal
        level={props.level}
        open={dialogOpen}
        onClose={() => setOpen(false)}
        onReviewRule={props.onReviewRule}
        readOnly
      />
    </>
  );
}
