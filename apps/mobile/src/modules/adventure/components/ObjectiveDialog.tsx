import { useEffect, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import { useTranslation } from 'react-i18next';
import { getBoardAudio } from '../../board/index.js';
import { useSettingsStore } from '../../settings/index.js';
import type { AdventureLevel } from '../model/types.js';
import { describeObjective } from '../services/objective.js';
import { StarCriteriaList } from './StarCriteriaList.js';
import { ObjectiveDialogFooter } from './ObjectiveDialogFooter.js';

export interface ObjectiveDialogProps {
  readonly level: AdventureLevel | null;
  readonly open: boolean;
  readonly lives?: number;
  readonly countdown?: string | null;
  readonly onClose: () => void;
  readonly onStart?: (level: AdventureLevel) => void;
  readonly readOnly?: boolean;
}

function DialogHeader({
  level,
  onClose,
}: {
  readonly level: AdventureLevel;
  readonly onClose: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}
    >
      <Box>
        <Typography variant="h3" sx={{ fontWeight: 800 }}>
          {t('adventure.levelTitle', { number: level.number })}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
          {t(level.nameKey)}
        </Typography>
      </Box>
      <IconButton
        size="small"
        onClick={onClose}
        aria-label="Fermer"
        data-testid="close-dialog-button"
      >
        <CloseIcon />
      </IconButton>
    </Box>
  );
}

function ObjectivePill({ level }: { readonly level: AdventureLevel }): ReactNode {
  const { t } = useTranslation();
  const objective = describeObjective(level.config);
  return (
    <Box
      data-testid="objective-pill"
      sx={{
        my: 1.5,
        py: 0.9,
        px: 2,
        borderRadius: 999,
        bgcolor: 'primary.main',
        color: 'primary.contrastText',
        textAlign: 'center',
      }}
    >
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {t(objective.translationKey, objective.params)}
      </Typography>
    </Box>
  );
}

const DIALOG_PAPER_SX = {
  m: 2,
  p: 2.5,
  borderRadius: 3,
  overflow: 'hidden',
  maxHeight: 'none',
} as const;

function useDialogSound(open: boolean): void {
  useEffect(() => {
    if (open && useSettingsStore.getState().soundEnabled) {
      getBoardAudio().play('dialogOpen');
    }
  }, [open]);
}

export function ObjectiveDialog(props: ObjectiveDialogProps): ReactNode {
  const { level, open, lives, countdown, onClose, onStart } = props;
  useDialogSound(open);

  if (!level) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      data-testid="objective-dialog"
      PaperProps={{
        'data-testid': 'objective-dialog-paper',
        style: { overflow: 'hidden' },
        sx: DIALOG_PAPER_SX,
      }}
    >
      <DialogHeader level={level} onClose={onClose} />
      <ObjectivePill level={level} />
      <StarCriteriaList level={level} />
      <ObjectiveDialogFooter
        level={level}
        lives={lives}
        countdown={countdown}
        onStart={onStart}
        readOnly={props.readOnly}
        onClose={onClose}
      />
    </Dialog>
  );
}
