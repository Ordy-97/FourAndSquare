import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import { useTranslation } from 'react-i18next';
import type { AdventureLevel } from '../model/types.js';
import { describeObjective } from '../services/objective.js';
import { StarCriteriaList } from './StarCriteriaList.js';
import { BonusSlot } from './BonusSlot.js';

export interface ObjectiveDrawerProps {
  readonly level: AdventureLevel | null;
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onStart: (level: AdventureLevel) => void;
}

function DrawerHeader({
  level,
  onClose,
}: {
  readonly level: AdventureLevel;
  readonly onClose: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="h3">{t('adventure.levelTitle', { number: level.number })}</Typography>
        <IconButton size="small" onClick={onClose} aria-label="Fermer">
          <CloseIcon />
        </IconButton>
      </Box>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>
        {t(level.nameKey)}
      </Typography>
    </>
  );
}

function ObjectiveBanner({ level }: { readonly level: AdventureLevel }): ReactNode {
  const { t } = useTranslation();
  const objective = describeObjective(level.config);
  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: 2,
        bgcolor: 'primary.light',
        color: 'primary.contrastText',
        mb: 1.5,
      }}
    >
      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
        {t('adventure.drawer.objectiveLabel')}
      </Typography>
      <Typography variant="body2">{t(objective.translationKey, objective.params)}</Typography>
    </Box>
  );
}

function ObjectiveCriteriaSection({ level }: { readonly level: AdventureLevel }): ReactNode {
  const { t } = useTranslation();
  return (
    <>
      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
        {t('adventure.drawer.criteriaLabel')}
      </Typography>
      <StarCriteriaList level={level} />
      <BonusSlot />
    </>
  );
}

function ObjectivePlayButton({
  level,
  onStart,
}: {
  readonly level: AdventureLevel;
  readonly onStart: (level: AdventureLevel) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Button
      variant="contained"
      color="primary"
      size="large"
      fullWidth
      startIcon={<PlayArrowIcon />}
      onClick={() => onStart(level)}
      data-testid="start-level-button"
      sx={{ mt: 1, py: 1.2, fontWeight: 800, fontSize: '1rem', borderRadius: 3 }}
    >
      {t('adventure.drawer.playButton')}
    </Button>
  );
}

export function ObjectiveDrawer(props: ObjectiveDrawerProps): ReactNode {
  const { level, open, onClose, onStart } = props;
  if (!level) return null;

  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      data-testid="objective-drawer"
      PaperProps={{
        sx: {
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          maxWidth: { xs: '100%', sm: 440 },
          mx: 'auto',
          p: 2.5,
          maxHeight: '80vh',
        },
      }}
    >
      <DrawerHeader level={level} onClose={onClose} />
      <ObjectiveBanner level={level} />
      <ObjectiveCriteriaSection level={level} />
      <ObjectivePlayButton level={level} onStart={onStart} />
    </Drawer>
  );
}
