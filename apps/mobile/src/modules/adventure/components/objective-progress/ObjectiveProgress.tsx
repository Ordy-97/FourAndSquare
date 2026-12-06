import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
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
  readonly onTimeUp?: () => void;
  readonly onReviewRule?: () => void;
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

function getSquaresCounts(gameState: GameState) {
  const p1 = gameState.completedSquares.filter((s) => s.completedBy === 'player1').length;
  const p2 = gameState.completedSquares.filter((s) => s.completedBy === 'player2').length;
  return { p1, p2 };
}

function ObjectiveReminderButton({
  props,
  onOpen,
}: {
  readonly props: ObjectiveProgressProps;
  readonly onOpen: () => void;
}): ReactNode {
  const { level, gameState, isGameOver, paused, addedSeconds, showHourglassBonus, onTimeUp } =
    props;
  const { t } = useTranslation();
  const objectiveType = resolveObjectiveType(level.config);
  const { p1, p2 } = getSquaresCounts(gameState);
  const renderer = OBJECTIVE_PROGRESS_REGISTRY[objectiveType];
  return (
    <Box
      component="button"
      type="button"
      onClick={onOpen}
      data-testid="objective-reminder-line"
      data-objective-type={objectiveType}
      data-tour="step-1"
      aria-label={describeObjectiveShort(level.config).text}
      sx={BUTTON_SX}
    >
      <InfoOutlinedIcon sx={{ fontSize: '0.9rem', color: 'text.secondary' }} />
      {renderer({ config: level.config, gameState, p1Squares: p1, p2Squares: p2, t })}
      <ConstraintGauges
        config={level.config}
        movesCount={gameState.movesCount}
        isGameOver={isGameOver}
        paused={paused}
        addedSeconds={addedSeconds}
        showHourglassBonus={showHourglassBonus}
        onTimeUp={onTimeUp}
      />
    </Box>
  );
}

export function ObjectiveProgress(props: ObjectiveProgressProps): ReactNode {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <>
      <ObjectiveReminderButton props={props} onOpen={() => setDialogOpen(true)} />
      <LevelModal
        level={props.level}
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onReviewRule={props.onReviewRule}
        readOnly
      />
    </>
  );
}
