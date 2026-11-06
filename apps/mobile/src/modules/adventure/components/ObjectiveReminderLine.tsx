import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { useTranslation } from 'react-i18next';
import type { GameState } from '@fourandsquare/game-core';
import type { AdventureLevel } from '../model/types.js';
import { ObjectiveDialog } from './ObjectiveDialog.js';
import { ObjectiveReminderContent } from './ObjectiveReminderContent.js';

export interface ObjectiveReminderLineProps {
  readonly level: AdventureLevel;
  readonly gameState: GameState;
  readonly isGameOver: boolean;
  readonly paused?: boolean;
  readonly isTutorialActive?: boolean;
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

export function ObjectiveReminderLine(props: ObjectiveReminderLineProps): ReactNode {
  const { level, isTutorialActive = false } = props;
  const { t } = useTranslation();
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
        aria-label={t('adventure.reminder.viewObjectiveAria')}
        sx={BUTTON_SX}
      >
        <InfoOutlinedIcon sx={{ fontSize: '0.95rem', color: 'text.secondary' }} />
        <Typography variant="caption" data-testid="objective-reminder-text" sx={TYPOGRAPHY_SX}>
          <ObjectiveReminderContent {...props} />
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
