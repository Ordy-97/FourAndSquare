import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useTranslation } from 'react-i18next';

export interface GuidedStageIndicatorProps {
  readonly stageIndex: number;
  readonly totalStages: number;
  readonly completed?: boolean;
}

function StagePip({
  isDone,
  isActive,
}: {
  readonly isDone: boolean;
  readonly isActive: boolean;
}): ReactNode {
  if (isDone) {
    return (
      <CheckCircleIcon color="success" sx={{ fontSize: 15, transition: 'transform 200ms ease' }} />
    );
  }
  return (
    <Box
      sx={{
        width: isActive ? 18 : 8,
        height: 8,
        borderRadius: 4,
        bgcolor: isActive ? 'primary.main' : 'action.disabled',
        transition: 'width 200ms ease, background-color 200ms ease',
      }}
    />
  );
}

export function GuidedStageIndicator({
  stageIndex,
  totalStages,
  completed = false,
}: GuidedStageIndicatorProps): ReactNode {
  const { t } = useTranslation();
  const label = t('adventure.play.guidedStageProgress', {
    current: stageIndex + 1,
    total: totalStages,
  });
  return (
    <Box
      data-testid="guided-stage-indicator"
      data-stage-index={stageIndex}
      data-total-stages={totalStages}
      aria-label={label}
      sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }} aria-hidden="true">
        {Array.from({ length: totalStages }, (_, idx) => (
          <StagePip
            key={idx}
            isDone={idx < stageIndex || (idx === stageIndex && completed)}
            isActive={idx === stageIndex}
          />
        ))}
      </Box>
      <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>
        {stageIndex + 1}/{totalStages}
      </Typography>
    </Box>
  );
}
