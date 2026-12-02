import type { MouseEvent, ReactNode } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import { useTranslation } from 'react-i18next';

export interface DifficultyChipProps {
  readonly reported: boolean;
  readonly onReport: () => void;
}

export function DifficultyChip({ reported, onReport }: DifficultyChipProps): ReactNode {
  const { t } = useTranslation();

  const handleClick = (event: MouseEvent) => {
    event.stopPropagation();
    if (!reported) onReport();
  };

  return (
    <Box
      sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}
      onClick={(e) => e.stopPropagation()}
    >
      {reported ? (
        <Chip
          icon={<CheckCircleOutlineIcon />}
          label={t('feedback.difficulty.reported')}
          color="success"
          variant="outlined"
          size="small"
          data-testid="feedback-difficulty-reported"
          sx={{ fontWeight: 600 }}
        />
      ) : (
        <Chip
          icon={<FlagOutlinedIcon />}
          label={t('feedback.difficulty.chip')}
          color="default"
          variant="outlined"
          size="small"
          clickable
          onClick={handleClick}
          data-testid="feedback-difficulty-chip"
          sx={{ fontWeight: 600, minHeight: 32 }}
        />
      )}
    </Box>
  );
}
