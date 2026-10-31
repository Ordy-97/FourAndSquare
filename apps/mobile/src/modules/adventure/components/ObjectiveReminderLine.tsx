import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import type { GameState } from '@fourandsquare/game-core';
import type { AdventureLevel } from '../model/types.js';
import { describeObjectiveShort } from '../services/objectiveShort.js';
import { ObjectiveDialog } from './ObjectiveDialog.js';
import { ObjectiveTimerCountdown } from './ObjectiveTimerCountdown.js';

export interface ObjectiveReminderLineProps {
  readonly level: AdventureLevel;
  readonly gameState: GameState;
  readonly isGameOver: boolean;
  readonly paused?: boolean;
  readonly isTutorialActive?: boolean;
}

function renderTimedProgress(
  p1: number,
  config: AdventureLevel['config'],
  isGameOver: boolean,
  paused?: boolean,
): ReactNode {
  return (
    <>
      <span>{`${p1}/${config.totalPoint} carrés · `}</span>
      <ObjectiveTimerCountdown
        totalTime={config.totalTime}
        isGameOver={isGameOver}
        paused={paused}
      />
    </>
  );
}

function renderCoupsProgress(p1: number, config: AdventureLevel['config'], moves: number): string {
  const rem = Math.max(0, (config.coups ?? 0) - moves);
  const text = `${rem} coups restants`;
  if (config.victoryCondition === 'maxSquares') return `Plus de carrés que l'IA · ${text}`;
  const prefix = config.pointToHit ? 'Point doré · ' : '';
  return `${prefix}${p1}/${config.totalPoint} carrés · ${text}`;
}

function renderDefaultProgress(
  p1: number,
  p2: number,
  config: AdventureLevel['config'],
  moves: number,
): string {
  if (config.victoryCondition === 'maxSquares') {
    return moves > 0 ? `Plus de carrés que l'IA (${p1} - ${p2})` : "Plus de carrés que l'IA";
  }
  if (config.victoryCondition === 'noConcede') {
    return `Sans concéder de point (${p1}/${config.totalPoint})`;
  }
  if (config.pointToHit) return `Point doré · ${p1}/${config.totalPoint} carrés`;
  if (config.inactiveDots && config.inactiveDots.length > 0) {
    return `Points bloqués · ${p1}/${config.totalPoint} carrés`;
  }
  if (config.totalPoint > 0) return `${p1}/${config.totalPoint} carrés`;
  return describeObjectiveShort(config).text;
}

function renderProgressContent(
  level: AdventureLevel,
  gameState: GameState,
  isGameOver: boolean,
  paused?: boolean,
): ReactNode {
  const config = level.config;
  const p1 = gameState.completedSquares.filter((s) => s.completedBy === 'player1').length;
  const p2 = gameState.completedSquares.filter((s) => s.completedBy === 'player2').length;

  if (config.totalTime > 0) {
    return renderTimedProgress(p1, config, isGameOver, paused);
  }
  if (config.coups !== undefined && config.coups > 0) {
    return renderCoupsProgress(p1, config, gameState.movesCount);
  }
  return renderDefaultProgress(p1, p2, config, gameState.movesCount);
}

const BUTTON_SX = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  alignSelf: 'center',
  gap: 0.5,
  cursor: 'pointer',
  background: 'none',
  border: 'none',
  py: 0.25,
  px: 1,
  borderRadius: 1,
  color: 'text.secondary',
  '&:hover': { bgcolor: 'action.hover' },
  '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' },
} as const;

const TYPOGRAPHY_SX = {
  color: 'text.secondary',
  fontWeight: 600,
  display: 'inline-flex',
  alignItems: 'center',
} as const;

export function ObjectiveReminderLine({
  level,
  gameState,
  isGameOver,
  paused,
  isTutorialActive = false,
}: ObjectiveReminderLineProps): ReactNode {
  const [dialogOpen, setDialogOpen] = useState(false);
  if (level.number < 6 && isTutorialActive && level.number !== 1) return null;

  return (
    <>
      <Box
        component="button"
        type="button"
        onClick={() => setDialogOpen(true)}
        data-testid="objective-reminder-line"
        data-tour="step-1"
        aria-label="Voir l'objectif du niveau"
        sx={BUTTON_SX}
      >
        <InfoOutlinedIcon sx={{ fontSize: '0.95rem', color: 'text.secondary' }} />
        <Typography variant="caption" data-testid="objective-reminder-text" sx={TYPOGRAPHY_SX}>
          {renderProgressContent(level, gameState, isGameOver, paused)}
        </Typography>
      </Box>

      <ObjectiveDialog
        level={level}
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        readOnly
      />
    </>
  );
}
