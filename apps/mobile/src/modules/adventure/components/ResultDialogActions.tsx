import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

export interface ResultActionProps {
  readonly hasNextLevel?: boolean;
  readonly onContinue: () => void;
  readonly onReplay: () => void;
  readonly onNextLevel?: () => void;
  readonly onBackToMap?: () => void;
}

export function VictoryActions(props: ResultActionProps): ReactNode {
  const { hasNextLevel, onReplay, onNextLevel } = props;
  const { t } = useTranslation();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, width: '100%', pt: 1 }}>
      {hasNextLevel && onNextLevel ? (
        <Button
          variant="contained"
          color="primary"
          onClick={onNextLevel}
          data-testid="result-next-level-button"
          fullWidth
          sx={{ fontWeight: 800 }}
        >
          {t('adventure.result.nextLevelButton')}
        </Button>
      ) : (
        <Typography
          variant="body2"
          data-testid="result-new-levels-soon"
          sx={{ fontWeight: 700, color: 'text.secondary', my: 0.5, textAlign: 'center' }}
        >
          {t('adventure.result.newLevelsSoon')}
        </Typography>
      )}
      <Button
        variant={hasNextLevel ? 'outlined' : 'contained'}
        color="primary"
        onClick={onReplay}
        data-testid="result-replay-button"
        fullWidth
        sx={{ fontWeight: 700 }}
      >
        {t('adventure.result.replayButton')}
      </Button>
    </Box>
  );
}

export function DefeatActions({
  onReplay,
  onBackToMap,
}: {
  readonly onContinue?: () => void;
  readonly onReplay: () => void;
  readonly onBackToMap?: () => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, width: '100%', pt: 1 }}>
      <Button
        variant="contained"
        color="primary"
        onClick={onReplay}
        data-testid="result-retry-button"
        fullWidth
        sx={{ fontWeight: 800 }}
      >
        {t('adventure.result.retryButton')}
      </Button>
      <Button
        variant="outlined"
        color="inherit"
        onClick={onBackToMap}
        data-testid="result-back-to-map-button"
        fullWidth
        sx={{ fontWeight: 700 }}
      >
        {t('adventure.result.backToMapButton')}
      </Button>
    </Box>
  );
}
